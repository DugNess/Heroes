import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import knex from '../database';

interface UserTable {
    id?: number;
    nombre: string;
    email: string;
    password?: string;
}

interface AuthRequest extends Request {
    userId?: number; 
}

export const register = async (req: Request, res: Response) => {
    const { nombre, email, password } = req.body;
    
    if (!nombre || !email || !password) {
        return res.status(400).json({ error: "Faltan datos requeridos (nombre, email, password)." });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const insertedUsers = await knex<UserTable>('users').insert({
            nombre: nombre,
            email: email,
            password: hashedPassword
        }).returning('*');

        if (!insertedUsers || insertedUsers.length === 0) {
            return res.status(500).json({ error: "Error al crear el usuario." });
        }

        res.status(201).json({ 
            message: "Usuario registrado con éxito", 
            userId: insertedUsers[0]?.id
        });

    } catch (error) {
        console.error("Error al insertar usuario con Knex:", error);
        res.status(400).json({ error: "El email ya existe o datos inválidos." });
    }
};

export const login = async (req: Request, res: Response) => {
    const { email, password } = req.body;
    console.log("datos del login:", req.body);
    try {
        const user: UserTable | undefined = await knex<UserTable>('users')
            .where({ email })
            .first();

        console.log("Usuario encontrado en login:", user);

        if (!user || user.password === undefined || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ error: "Credenciales inválidas" });
        }

        const secret = process.env.JWT_SECRET || 'secret_key';
        const token = jwt.sign({ id: user.id }, secret, { expiresIn: '1h' });
        console.log("Token generado en login:", token);
        
        res.json({ token, nombre: user.nombre });
    } catch (error) {
        console.error("Error durante el login con Knex:", error);
        res.status(500).json({ error: "Error en el servidor al intentar iniciar sesión." });
    }
};

export const updateUser = async (req: AuthRequest, res: Response) => {
    const userId = req.userId; 
    const { nombre, email } = req.body;
    
    if (!userId) {
        return res.status(403).json({ error: "Acceso denegado. ID de usuario no encontrado." });
    }

    const updateData: { nombre?: string; email?: string } = {};
    if (nombre) updateData.nombre = nombre;
    if (email) updateData.email = email;

    if (Object.keys(updateData).length === 0) {
        return res.status(400).json({ message: "No se proporcionaron datos para actualizar." });
    }
    
    try {
        const rowsAffected = await knex<UserTable>('users')
            .where({ id: userId })
            .update(updateData);

        if (rowsAffected === 0) {
            return res.status(404).json({ error: "Usuario no encontrado o no se pudo actualizar." });
        }

        const updatedUser = await knex<UserTable>('users')
            .select('id', 'nombre', 'email')
            .where({ id: userId })
            .first();

        res.json({ 
            message: "Datos de usuario actualizados con éxito",
            user: updatedUser
        });

    } catch (error) {
        console.error("Error al actualizar usuario con Knex:", error);
        res.status(400).json({ error: "No se pudo actualizar el usuario. El email podría estar ya en uso o datos inválidos." });
    }
};
