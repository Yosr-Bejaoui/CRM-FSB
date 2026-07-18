import * as sallesService from './salles.service.js';

export const getSallesController = async (req, res) => {
    try {
        const salles = await sallesService.getSalles(req.query);
        res.json(salles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const createSalleController = async (req, res) => {
    try {
        const salle = await sallesService.createSalle(req.body);
        res.status(201).json(salle);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const getSalleByIdController = async (req, res) => {
    try {
        const salle = await sallesService.getSalleById(req.params.id);
        res.json(salle);
    } catch (error) {
        res.status(404).json({ error: error.message });
    }
};

export const updateSalleController = async (req, res) => {
    try {
        const salle = await sallesService.updateSalle(req.params.id, req.body);
        res.json(salle);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const deleteSalleController = async (req, res) => {
    try {
        await sallesService.deleteSalle(req.params.id);
        res.json({ message: 'Salle supprimée' });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

export const getSallesDisponiblesController = async (req, res) => {
    try {
        const { dateHeure, duree, type } = req.query;
        if (!dateHeure || !duree) {
            return res.status(400).json({ error: 'dateHeure et duree (en minutes) sont requis' });
        }
        
        const salles = await sallesService.getSallesDisponibles(dateHeure, parseInt(duree), type);
        res.json(salles);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
