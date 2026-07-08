import { createUser, getUsers, getUserById, updateUser, deleteUser } from './users.service.js'

export const createUserController = async (req, res) => {
    try {
        const user = await createUser(req.body)
        res.status(201).json(user)
    } catch (error) {
        res.status(400).json({ error: error.message })
    }
}

export const getUsersController = async (req, res) => {
    try {
        const users = await getUsers()
        res.json(users)
    } catch (error) {
        res.status(500).json({ error: error.message })
    }
}

export const getUserByIdController = async (req, res) => {
    try {
        const user = await getUserById(req.params.id)
        res.json(user)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}

export const updateUserController = async (req, res) => {
    try {
        const user = await updateUser(req.params.id, req.body)
        res.json(user)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}

export const deleteUserController = async (req, res) => {
    try {
        const result = await deleteUser(req.params.id)
        res.json(result)
    } catch (error) {
        res.status(404).json({ error: error.message })
    }
}
