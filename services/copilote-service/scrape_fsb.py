import os
import time
import json
import logging
from urllib.parse import urljoin, urlparse, unquote
import requests
from bs4 import BeautifulSoup
import re

# --- Configuration Constants ---
BASE_URL = "http://www.fsb.rnu.tn/"
MAX_PAGES = 200
MAX_DEPTH = 3
OUTPUT_DIR = "data"
DELAY_SECONDS = 2
USER_AGENT = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 FSB-RAG-Crawler/1.0"

# --- Setup Logging ---
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler("errors.log", encoding="utf-8"),
        logging.StreamHandler()
    ]
)

class FSBCrawler:
    def __init__(self, base_url, max_pages, max_depth, output_dir, delay):
        self.base_url = base_url
        self.domain = urlparse(base_url).netloc
        self.max_pages = max_pages
        self.max_depth = max_depth
        self.output_dir = output_dir
        self.delay = delay
        
        self.visited_urls = set()
        self.downloaded_pdfs = set()
        self.manifest = []
        self.pages_crawled = 0
        
        self.session = requests.Session()
        self.session.headers.update({"User-Agent": USER_AGENT})
        
        self.pdfs_dir = os.path.join(output_dir, "pdfs")
        self.pages_dir = os.path.join(output_dir, "pages")
        
        os.makedirs(self.pdfs_dir, exist_ok=True)
        os.makedirs(self.pages_dir, exist_ok=True)

    def is_valid_url(self, url):
        parsed = urlparse(url)
        # Accept the main domain and any subdomains or paths, but strict on the domain name.
        return parsed.netloc == self.domain or parsed.netloc.endswith("." + self.domain) or parsed.netloc == ""

    def sanitize_filename(self, filename):
        # Remove invalid characters for Windows/Linux filesystems
        return re.sub(r'[\\/*?:"<>|]', "", filename)
        
    def get_filename_from_url(self, url, extension=".txt"):
        parsed = urlparse(url)
        path = unquote(parsed.path).strip("/")
        if not path:
            return f"index{extension}"
        
        filename = path.replace("/", "_")
        return self.sanitize_filename(filename) + extension

    def download_pdf(self, url):
        # Standardize the URL (remove trailing slashes, fragments)
        url = urlparse(url)._replace(fragment="").geturl()
        
        if url in self.downloaded_pdfs:
            return
            
        try:
            logging.info(f"Downloading PDF: {url}")
            response = self.session.get(url, stream=True, timeout=15)
            response.raise_for_status()
            
            # Extract filename from URL
            parsed = urlparse(url)
            filename = os.path.basename(unquote(parsed.path))
            if not filename.lower().endswith(".pdf"):
                filename += ".pdf"
                
            filename = self.sanitize_filename(filename)
            filepath = os.path.join(self.pdfs_dir, filename)
            
            with open(filepath, "wb") as f:
                for chunk in response.iter_content(chunk_size=8192):
                    if chunk:
                        f.write(chunk)
                    
            self.downloaded_pdfs.add(url)
            self.manifest.append({
                "source_url": url,
                "file_path": os.path.join("pdfs", filename),
                "type": "pdf"
            })
            logging.info(f"Saved PDF to {filepath}")
            
        except requests.exceptions.RequestException as e:
            logging.error(f"Failed to download PDF {url}: {e}")
        except Exception as e:
            logging.error(f"Unexpected error while downloading PDF {url}: {e}")

    def extract_text(self, html):
        soup = BeautifulSoup(html, "html.parser")
        
        # Remove unwanted tags
        for element in soup(["nav", "footer", "script", "style", "header", "aside", "noscript", "iframe"]):
            element.decompose()
            
        # Get text and clean it up
        text = soup.get_text(separator="\n")
        
        # Remove extra whitespace and blank lines
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        return "\n".join(lines)

    def process_page(self, url, depth):
        # Normalize URL to prevent duplicates (e.g., http vs https, trailing slash vs no trailing slash - simplified approach)
        url = urlparse(url)._replace(fragment="").geturl()
        
        if url in self.visited_urls or self.pages_crawled >= self.max_pages or depth > self.max_depth:
            return []
            
        self.visited_urls.add(url)
        
        # Be polite
        if self.pages_crawled > 0:
            time.sleep(self.delay)
            
        self.pages_crawled += 1
        logging.info(f"Crawling [{self.pages_crawled}/{self.max_pages}] (Depth {depth}): {url}")
        
        try:
            response = self.session.get(url, timeout=15)
            response.raise_for_status()
            
            # Check content type
            content_type = response.headers.get("Content-Type", "").lower()
            if "application/pdf" in content_type:
                self.download_pdf(url)
                return []
                
            if "text/html" not in content_type:
                logging.info(f"Skipping non-HTML/PDF content at {url} ({content_type})")
                return []
                
            html = response.text
            text_content = self.extract_text(html)
            
            if text_content:
                filename = self.get_filename_from_url(url, ".txt")
                filepath = os.path.join(self.pages_dir, filename)
                
                with open(filepath, "w", encoding="utf-8") as f:
                    f.write(f"Source URL: {url}\n\n")
                    f.write(text_content)
                    
                self.manifest.append({
                    "source_url": url,
                    "file_path": os.path.join("pages", filename),
                    "type": "page"
                })
                
            # Find links
            soup = BeautifulSoup(html, "html.parser")
            links_to_visit = []
            
            for a_tag in soup.find_all("a", href=True):
                href = a_tag["href"]
                
                # Skip fragments and mailto/tel
                if href.startswith("#") or href.startswith("mailto:") or href.startswith("tel:") or href.startswith("javascript:"):
                    continue
                    
                next_url = urljoin(url, href)
                
                # Clean URL and keep only relevant domains
                next_url = urlparse(next_url)._replace(fragment="").geturl()
                
                if self.is_valid_url(next_url):
                    if next_url.lower().endswith(".pdf"):
                        self.download_pdf(next_url)
                    else:
                        links_to_visit.append(next_url)
                        
            return links_to_visit
            
        except requests.exceptions.RequestException as e:
            logging.error(f"Failed to crawl {url}: {e}")
            return []
        except Exception as e:
            logging.error(f"Unexpected error while crawling {url}: {e}")
            return []

    def crawl(self):
        logging.info(f"Starting crawl at {self.base_url}")
        logging.info(f"Max Pages: {self.max_pages}, Max Depth: {self.max_depth}, Output Dir: {self.output_dir}")
        
        # Queue of tuples: (url, depth)
        queue = [(self.base_url, 0)]
        
        while queue and self.pages_crawled < self.max_pages:
            current_url, current_depth = queue.pop(0)
            
            # Double check limits before processing
            if current_url not in self.visited_urls and current_depth <= self.max_depth:
                new_links = self.process_page(current_url, current_depth)
                
                # Append unseen links to queue with incremented depth
                for link in new_links:
                    # Quick pre-check to prevent massive queue growth for known URLs
                    if link not in self.visited_urls and (link, current_depth + 1) not in queue:
                        queue.append((link, current_depth + 1))
                        
        self.save_manifest()
        logging.info("Crawl finished.")
        logging.info(f"Pages crawled: {self.pages_crawled}")
        logging.info(f"PDFs downloaded: {len(self.downloaded_pdfs)}")

    def save_manifest(self):
        manifest_path = os.path.join(self.output_dir, "manifest.json")
        try:
            with open(manifest_path, "w", encoding="utf-8") as f:
                json.dump(self.manifest, f, indent=4)
            logging.info(f"Saved manifest to {manifest_path}")
        except Exception as e:
            logging.error(f"Failed to save manifest: {e}")

if __name__ == "__main__":
    crawler = FSBCrawler(
        base_url=BASE_URL,
        max_pages=MAX_PAGES,
        max_depth=MAX_DEPTH,
        output_dir=OUTPUT_DIR,
        delay=DELAY_SECONDS
    )
    crawler.crawl()
