import fs from 'fs';
import path from 'path';

async function descargarDatos() {
    try {
        console.log("⏳ Buscando la última versión de LoL...");
        const resVersiones = await fetch('https://ddragon.leagueoflegends.com/api/versions.json');
        const versiones = await resVersiones.json();
        const ultimaVersion = versiones[0];
        console.log(`✅ Última versión: ${ultimaVersion}`);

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
                id: champ.id, 
                name: champ.name, 
                title: champ.title, 
                role: rol, 
                damage: danio, 
                type: tipoEspañol, 
                estilos: estilos, 
                partype: champ.partype, 
                imageUrl: `https://ddragon.leagueoflegends.com/cdn/${ultimaVersion}/img/champion/${champ.id}.png` 
            };
        });

        fs.writeFileSync(path.join(process.cwd(), 'src', 'data', 'champions.js'), `export const champions = ${JSON.stringify(campeonesLimpios, null, 2)};\n`);
        
        // --- ÍTEMS ---
        const resItems = await fetch(`https://ddragon.leagueoflegends.com/cdn/${ultimaVersion}/data/es_MX/item.json`);
        const dataItems = await resItems.json();
        const itemsArray = Object.values(dataItems.data);

        // IDs permitidos SOLO para botas (Tier 2 y Tier 3)
        const validBootIds = ["3006", "3047", "3111", "3117", "3158", "3168", "3170", "3174", "3175", "3171", "3172", "3173"];
        // IDs de ítems eliminados (Céfiro, Arena, etc.)
        const removedItemIds = ["3172", "3173", "447109", "447112", "443056"]; // Ojo: 3172 y 3173 son botas mejoradas, no los borres si las querés

        const itemsLimpios = itemsArray.filter(item => {
            const itemId = item.image.full.split('.')[0];
            if (removedItemIds.includes(itemId)) return false;
            if (item.tags.includes("Boots")) {
                if (!validBootIds.includes(itemId)) return false;
                return true;
            }
            return (item.gold.total > 2000) && item.gold.purchasable && !item.tags.includes("Consumable") && !item.requiredAlly && item.maps["11"] === true;
        }).map(item => ({
            id: item.image.full, // Mantenemos el ID como texto (ej. "3006.png")
            name: item.name,
            tags: item.tags || [],
            gold: item.gold.total,
            imageUrl: `https://ddragon.leagueoflegends.com/cdn/${ultimaVersion}/img/item/${item.image.full}`
        }));

        fs.writeFileSync(path.join(process.cwd(), 'src', 'data', 'items.js'), `export const items = ${JSON.stringify(itemsLimpios, null, 2)};\n`);

        // --- RUNAS (Extraídas de Data Dragon) ---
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

        console.log(`🎉 ¡Éxito! ${campeonesLimpios.length} campeones, ${itemsLimpios.length} ítems y ${runasArray.length} runas.`);

    } catch (error) {
        console.error("❌ Error:", error);
    }
}

descargarDatos();