import fs from 'fs';
import path from 'path';

async function descargarDatos() {
    try {
        console.log("Buscando la última versión de LoL...");
        const resVersiones = await fetch('https://ddragon.leagueoflegends.com/api/versions.json');
        const versiones = await resVersiones.json();
        const ultimaVersion = versiones[0];
        console.log(`Última versión: ${ultimaVersion}`);

        // --- CAMPEONES ---
        const resCampeones = await fetch(`https://ddragon.leagueoflegends.com/cdn/${ultimaVersion}/data/es_MX/champion.json`);
        const dataCampeones = await resCampeones.json();
        const campeonesArray = Object.values(dataCampeones.data);
        
        const campeonesLimpios = campeonesArray.map(champ => {
            let rol = "FILL"; let danio = "AD"; let tipo = champ.tags[0];
            const tipoEspañol = { "Mage": "Mago", "Fighter": "Luchador", "Tank": "Tanque", "Assassin": "Asesino", "Marksman": "Tirador", "Support": "Soporte" }[tipo] || "Híbrido";

            if (champ.tags.includes("Marksman")) { rol = "ADC"; danio = "AD"; }
            else if (champ.tags.includes("Support")) { rol = "SUPPORT"; danio = "AP"; }
            else if (champ.tags.includes("Mage")) { rol = "MID"; danio = "AP"; }
            else if (champ.tags.includes("Assassin")) { rol = Math.random() > 0.5 ? "MID" : "JUNGLE"; danio = "AD"; }
            else if (champ.tags.includes("Fighter") || champ.tags.includes("Tank")) { rol = Math.random() > 0.5 ? "TOP" : "JUNGLE"; danio = "AD"; }

            let estilos = [];
            if (champ.tags.includes("Tank")) estilos.push("Tanque", "Primera Línea");
            if (champ.tags.includes("Assassin")) estilos.push("Asesino", "Ráfaga");
            if (champ.tags.includes("Marksman")) estilos.push("Tirador", "Daño Sostenido");
            if (champ.tags.includes("Mage")) estilos.push("Mago", "Ráfaga");
            if (danio === "AD") estilos.push("AD");
            if (danio === "AP") estilos.push("AP");

            return { 
                id: champ.id, name: champ.name, title: champ.title, role: rol, damage: danio, type: tipoEspañol, estilos: estilos, partype: champ.partype, 
                imageUrl: `https://ddragon.leagueoflegends.com/cdn/${ultimaVersion}/img/champion/${champ.id}.png` 
            };
        });

        fs.writeFileSync(path.join(process.cwd(), 'src', 'data', 'champions.js'), `export const champions = ${JSON.stringify(campeonesLimpios, null, 2)};\n`);
        
        // --- ÍTEMS (Lógica mejorada) ---
        console.log("Descargando y filtrando ítems...");
        const resItems = await fetch(`https://ddragon.leagueoflegends.com/cdn/${ultimaVersion}/data/es_MX/item.json`);
        const dataItems = await resItems.json();
        const itemsArray = Object.entries(dataItems.data);

        const excludedItemIds = new Set(["447109", "447112", "443056"]); // Objetos de Arena
        const validBootIds = new Set(["3006", "3047", "3111", "3117", "3158", "3168", "3170", "3171", "3172", "3173", "3174", "3175"]);

        const itemsLimpios = itemsArray
            .filter(([id, item]) => {
                if (excludedItemIds.has(id)) return false;
                if (item.maps?.["11"] !== true) return false; // Solo Grieta
                if (item.inStore === false || item.hideFromAll === true) return false;
                if (item.gold?.purchasable !== true) return false;
                if (item.requiredAlly || item.requiredChampion) return false;

                if (item.tags?.includes("Boots")) return validBootIds.has(id);

                return (item.gold.total > 2000 && !item.tags?.includes("Consumable"));
            })
            .map(([id, item]) => ({
                id: id, // Guardamos el ID puro en lugar de ".png"
                name: item.name,
                tags: item.tags || [],
                gold: item.gold.total,
                imageUrl: `https://ddragon.leagueoflegends.com/cdn/${ultimaVersion}/img/item/${item.image.full}`
            }));

        fs.writeFileSync(path.join(process.cwd(), 'src', 'data', 'items.js'), `export const items = ${JSON.stringify(itemsLimpios, null, 2)};\n`);

        // --- RUNAS ---
        console.log("Descargando y filtrando runas...");
        const resRunas = await fetch(`https://ddragon.leagueoflegends.com/cdn/${ultimaVersion}/data/es_MX/runesReforged.json`);
        const dataRunas = await resRunas.json();
        
        let runasArray = [];
        dataRunas.forEach(arbol => {
            arbol.slots.forEach(slot => {
                slot.runes.forEach(runa => {
                    runasArray.push({
                        id: runa.id,
                        name: runa.name,
                        imageUrl: `https://ddragon.leagueoflegends.com/cdn/img/${runa.icon}`
                    });
                });
            });
        });

        fs.writeFileSync(path.join(process.cwd(), 'src', 'data', 'runas.js'), `export const runas = ${JSON.stringify(runasArray, null, 2)};\n`);

        console.log(`Éxito! ${campeonesLimpios.length} campeones, ${itemsLimpios.length} ítems, ${runasArray.length} runas.`);

    } catch (error) {
        console.error("Error:", error);
    }
}

descargarDatos();