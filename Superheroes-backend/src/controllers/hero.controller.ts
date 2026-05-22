import { Request, Response } from 'express';
import knex from '../database'; 

interface CatSuperheroe {
    id: number;
    nombre: string;
    poder: string;
    fortaleza?: string;
    resistencia?: string;
    debilidad?: string;
    imagen_url: string;
}

interface Favorite {
    user_id: number;
    superheroe_id: number;
}

interface AuthRequest extends Request {
    userId?: number;
    heroId?: number; 
}

export const getCatalog = async (req: Request, res: Response) => {
    try {
        console.log("Obteniendo catálogo de superhéroes...");
        const heroes: CatSuperheroe[] = await knex<CatSuperheroe>('catsuperheroe')
            .limit(12) 
            .orderBy('nombre', 'asc');
            
        res.json(heroes);
    } catch (error) {
        console.error("Error al obtener catálogo:", error);
        res.status(500).json({ error: "Error interno del servidor al obtener el catálogo." });
    }
};

export const addFavorite = async (req: AuthRequest, res: Response) => {
    const userId = req.userId;
    const { heroId } = req.body; 

    if (!userId) {
        return res.status(403).json({ error: "No autorizado. Usuario no logeado." });
    }
    if (!heroId) {
        return res.status(400).json({ error: "Se requiere el ID del héroe." });
    }

    try {
        await knex<Favorite>('favorites').insert({
            user_id: userId,
            superheroe_id: heroId
        });
        
        res.json({ message: "Héroe agregado a favoritos" });
    } catch (error) {
        res.status(400).json({ error: "Error al agregar o el héroe ya está en favoritos." });
    }
};

export const getMyFavorites = async (req: AuthRequest, res: Response) => {
    const userId = req.userId;
  
    if (!userId) {
        return res.status(403).json({ error: "No autorizado. Usuario no logeado." });
    }

    try {
        const heroes: CatSuperheroe[] = await knex('catsuperheroe as c')
            .select('c.*') 
            .join('favorites as f', 'c.id', '=', 'f.superheroe_id') 
            .where('f.user_id', userId);
        
        res.json(heroes);
        
    } catch (error) {
        console.error("Error al obtener favoritos:", error);
        res.status(500).json({ error: "Error interno del servidor al obtener tus favoritos." });
    }
};

export const removeFavorite = async (req: AuthRequest, res: Response) => {
    const userId = req.userId;
    const { heroId } = req.params.id ? { heroId: parseInt(req.params.id as string) } : { heroId: undefined };
    
    if (!userId) {
        return res.status(403).json({ error: "No autorizado. Usuario no logeado." });
    }   
    if (!heroId) {
        return res.status(400).json({ error: "Se requiere el ID del héroe." });
    }
    try {
        const rowsDeleted = await knex<Favorite>('favorites')
            .where({ user_id: userId, superheroe_id: heroId })
            .del(); 
        if (rowsDeleted === 0) {
            return res.status(404).json({ error: "El héroe no estaba en tus favoritos." });
        }
        res.status(200).json({ message: "Héroe eliminado de favoritos." });
    } catch (error) {   
    }
};

export const createHero = async (req: Request, res: Response) => { 
    const { nombre, poder, fortaleza, resistencia, debilidad, imagen_url } = req.body;
    
    if (!nombre || !poder || !imagen_url) {
        return res.status(400).json({ error: "Faltan datos obligatorios (nombre, poder, imagen_url)." });
    }

    try {
        const [newHero] = await knex<CatSuperheroe>('catsuperheroe').insert({
            nombre,
            poder,
            fortaleza,
            resistencia,
            debilidad,
            imagen_url
        }).returning('*');

        res.status(201).json({ 
            message: "Superhéroe creado con éxito", 
            hero: newHero 
        });
    } catch (error) {
        console.error("Error al crear el superhéroe:", error);
        res.status(500).json({ error: "Error interno del servidor al crear el superhéroe." });
    }
};

export const updateHero = async (req: Request, res: Response) => {
    const heroId = parseInt(req.params.id as string);
    const dataToUpdate = req.body;

    if (isNaN(heroId)) {
        return res.status(400).json({ error: "ID de superhéroe inválido." });
    }

    try {
        const rowsAffected = await knex('catsuperheroe')
            .where({ id: heroId })
            .update(dataToUpdate);

        if (rowsAffected === 0) {
            return res.status(404).json({ error: `Superhéroe con ID ${heroId} no encontrado.` });
        }

        const updatedHero = await knex<CatSuperheroe>('catsuperheroe').where({ id: heroId }).first();

        res.json({ 
            message: "Datos del superhéroe actualizados con éxito", 
            hero: updatedHero 
        });
    } catch (error) {
        console.error("Error al actualizar el superhéroe:", error);
        res.status(400).json({ error: "Datos inválidos para la actualización." });
    }
};

export const deleteHero = async (req: Request, res: Response) => {
    const heroId = parseInt(req.params.id as string);

    console.log("Se eliminara el heroe con id:", heroId);
    if (isNaN(heroId)) {
        return res.status(400).json({ error: "ID de superhéroe inválido." });
    }

    try {
        await knex.transaction(async (trx) => {
            const favoritesDeleted = await trx('favorites')
                .where({ superheroe_id: heroId })
                .del();

            const heroesDeleted = await trx('catsuperheroe')
                .where({ id: heroId })
                .del();

            if (heroesDeleted === 0) {
                throw new Error("HeroeNotFound");
            }
        });

        res.json({ 
            message: `Superhéroe con ID ${heroId} y sus referencias han sido eliminados con éxito.` 
        });
        
    } catch (error) {
        if (error instanceof Error && error.message === "HeroeNotFound") {
            return res.status(404).json({ error: `Superhéroe con ID ${heroId} no encontrado.` });
        }
        console.error("Error al eliminar el superhéroe:", error);
        res.status(500).json({ error: "Error interno del servidor al eliminar el superhéroe." });
    }
};
