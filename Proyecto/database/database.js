import * as a SQLite from "expo-SQLite";

let db = null;

export const  obtenerBD = async () => {
    if (db === null ) {
        db = await SQLite.openDatabaseAsync("proyecto.db");
        
        await db.execAsync('
            ')
    }
    
} 