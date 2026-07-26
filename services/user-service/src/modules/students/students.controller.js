import { createStudent, getStudents, getStudentById, updateStudent, deleteStudent, getGroupes } from './students.service.js'

export const createStudentController = async (req, res) => {
    try {
        const student = await createStudent(req.body)
        res.status(201).json(student)
    } catch (error) {
        res.status(400).json({ message: error.message })
    }
}

export const getStudentsController = async (req, res) => {
    try {
        const students = await getStudents()
        res.json(students)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}

export const getStudentByIdController = async (req, res) => {
    try {
        const student = await getStudentById(req.params.id)
        res.json(student)
    } catch (error) {
        res.status(404).json({ message: error.message })
    }
}

export const updateStudentController = async (req, res) => {
    try {
        const student = await updateStudent(req.params.id, req.body)
        res.json(student)
    } catch (error) {
        res.status(404).json({ message: error.message })
    }
}

export const deleteStudentController = async (req, res) => {
    try {
        const result = await deleteStudent(req.params.id)
        res.json(result)
    } catch (error) {
        res.status(404).json({ message: error.message })
    }
}

export const getGroupesController = async (req, res) => {
    try {
        const groupes = await getGroupes()
        res.json(groupes)
    } catch (error) {
        res.status(500).json({ message: error.message })
    }
}
