import { useState, useEffect, useRef } from 'react';
import { champions } from '../data/champions';
import { items } from '../data/items';
import { runas } from '../data/runas';

const opcionesDanio = ["AD", "AP", "Híbrido"];
const opcionesTipo = ["Tanque", "Asesino", "Mago", "Tirador", "Luchador", "Soporte"];
const opcionesEstilo = ["Ráfaga", "Daño Sostenido", "Primera Línea", "Poder de Habilidad"];

const apOffMetaChamps = ["Ezreal", "Ashe", "Shyvana", "MissFortune", "KogMaw", "Tristana", "Sion", "MasterYi", "XinZhao", "Volibear", "Nunu", "Malphite", "Twitch", "Kaisa"];

const runasTags = {
    8010: "Luchador", // Conquistador
    8008: "Tirador",  // Ritmo Fatal
    8021: "Tirador",  // Pies Ligeros
    8112: "Asesino",  // Electrocutar
    8229: "Mago",     // Cometa Arcano
    8437: "Tanque",   // Garras del Inmortal
    8439: "Tanque",   // Post-choque
    8351: "Troll",    // Aumento Glaciar
    8360: "Troll"     // Libro de Hechizos
};

const SlotReel = ({ isSpinning, finalValue, options }) => {
    const [display, setDisplay] = useState(finalValue || options[0]);
    const intervalRef = useRef(null);

    useEffect(() => {
        if (isSpinning) {
            intervalRef.current = setInterval(() => {
                setDisplay(options[Math.floor(Math.random() * options.length)]);
            }, 50);
        } else {
            clearInterval(intervalRef.current);
            if (finalValue) setDisplay(finalValue);
        }
        return () => clearInterval(intervalRef.current);
    }, [isSpinning, finalValue, options]);

    return (
        <div className="glass-screen">
            <div className={`slot-block ${isSpinning ? 'blur-effect' : ''}`}>{display}</div>
            <div className="glass-reflection"></div>
        </div>
    );
};

function elegirSinRepetir(arr, cantidad) {
    let copia = [...arr];
    let elegidos = [];
    for (let i = 0; i < cantidad; i++) {
        if (copia.length === 0) break;
        const index = Math.floor(Math.random() * copia.length);
        elegidos.push(copia[index]);
        copia.splice(index, 1); 
    }
    return elegidos;
}

export default function Draft() {
    const [rol, setRol] = useState("MID");
    const [isSpinning, setIsSpinning] = useState(false);
    const [resultadoFinal, setResultadoFinal] = useState(null);
    const [attrs, setAttrs] = useState({ danio: null, tipo: null, estilo: null });

    const [modoItems, setModoItems] = useState("normal");
    const [modoCampeon, setModoCampeon] = useState("normal");
    const [modoRunas, setModoRunas] = useState("normal");

    const girarTragamonedas = () => {
        if (isSpinning) return;
        setIsSpinning(true);
        setResultadoFinal(null);

        setTimeout(() => {
            const finalDanio = opcionesDanio[Math.floor(Math.random() * opcionesDanio.length)];
            const finalTipo = opcionesTipo[Math.floor(Math.random() * opcionesTipo.length)];
            const finalEstilo = opcionesEstilo[Math.floor(Math.random() * opcionesEstilo.length)];

            setAttrs({ danio: finalDanio, tipo: finalTipo, estilo: finalEstilo });

            // --- LÓGICA DEL CAMPEÓN ---
            let posiblesChamps = champions.filter(c => c.role === rol);
            if (posiblesChamps.length === 0) posiblesChamps = champions;

            if (modoCampeon === "fullrandom") {
                posiblesChamps = champions;
            } else if (modoCampeon === "troll") {
                posiblesChamps = champions.filter(c => c.role !== rol);
            } else if (modoCampeon === "offmeta") {
                let filtrados = champions.filter(c => c.type === finalTipo && c.role !== rol);
                if (filtrados.length > 0) posiblesChamps = filtrados;
            }

            const mejorCampeon = posiblesChamps[Math.floor(Math.random() * posiblesChamps.length)];

            // --- LÓGICA DE ÍTEMS ---
            const botasDisponibles = items.filter(i => i.tags?.includes("Boots"));
            let poolItems = items.filter(i => !i.tags?.includes("Boots"));

            // Filtro de Maná
            if (mejorCampeon.partype !== "Mana") {
                poolItems = poolItems.filter(i => !i.tags?.includes("Mana") && !i.tags?.includes("ManaRegen"));
            }

            // Filtro por Modo y Daño
            if (modoItems === "troll") {
                if (apOffMetaChamps.includes(mejorCampeon.id)) {
                    poolItems = poolItems.filter(i => i.tags?.includes("SpellDamage"));
                } else if (mejorCampeon.damage === "AD") {
                    poolItems = poolItems.filter(i => i.tags?.includes("SpellDamage") || i.tags?.includes("Health") || i.tags?.includes("Armor"));
                } else {
                    poolItems = poolItems.filter(i => i.tags?.includes("Damage") || i.tags?.includes("CriticalStrike") || i.tags?.includes("AttackSpeed"));
                }
            } else if (modoItems === "fullrandom") {
                poolItems = items.filter(i => !i.tags?.includes("Boots")); 
            } else {
                if (finalDanio === "AP") {
                    poolItems = poolItems.filter(i => i.tags?.includes("SpellDamage") || i.tags?.includes("MagicPenetration"));
                } else if (finalDanio === "AD") {
                    poolItems = poolItems.filter(i => i.tags?.includes("Damage") || i.tags?.includes("CriticalStrike") || i.tags?.includes("AttackSpeed"));
                } else if (finalTipo === "Tanque" || finalEstilo === "Primera Línea") {
                    poolItems = poolItems.filter(i => i.tags?.includes("Health") || i.tags?.includes("Armor") || i.tags?.includes("SpellBlock"));
                }
            }

            // Fallback de seguridad
            if (poolItems.length < 5) {
                if (mejorCampeon.damage === "AD") {
                    poolItems = items.filter(i => !i.tags?.includes("Boots") && (i.tags?.includes("Damage") || i.tags?.includes("CriticalStrike") || i.tags?.includes("AttackSpeed")));
                } else if (mejorCampeon.damage === "AP") {
                    poolItems = items.filter(i => !i.tags?.includes("Boots") && (i.tags?.includes("SpellDamage") || i.tags?.includes("MagicPenetration")));
                } else {
                    poolItems = items.filter(i => !i.tags?.includes("Boots") && (i.tags?.includes("Health") || i.tags?.includes("Armor")));
                }
                if (poolItems.length < 5) {
                    poolItems = items.filter(i => !i.tags?.includes("Boots") && !i.tags?.includes("Consumable"));
                }
            }

            // --- SELECCIÓN DE BOTAS (BLINDADO) ---
             let botaElegida;
            const midBootIds = ["3172.png", "3170.png", "3173.png", "3175.png", "3171.png", "3174.png"];

            if (rol === "MID") {
                const botasMidDisponibles = botasDisponibles.filter(b => midBootIds.includes(b.id));
                if (botasMidDisponibles.length > 0) {
                    botaElegida = elegirSinRepetir(botasMidDisponibles, 1)[0];
                } else {
                    botaElegida = elegirSinRepetir(botasDisponibles, 1)[0];
                }
            } else if (rol === "ADC" || mejorCampeon.damage === "AD") {
                botaElegida = botasDisponibles.find(b => b.id === "3006.png" || b.id === "3047.png") || elegirSinRepetir(botasDisponibles, 1)[0];
            } else if (mejorCampeon.damage === "AP") {
                botaElegida = botasDisponibles.find(b => b.id === "3168.png" || b.id === "3158.png") || elegirSinRepetir(botasDisponibles, 1)[0];
            } else {
                botaElegida = elegirSinRepetir(botasDisponibles, 1)[0];
            }

            // --- MISIONES DE ROL ---
            let cantidadLegendarios = 5;
            let itemsEspeciales = [];

            if (rol === "ADC") {
                cantidadLegendarios = 6;
            } else if (rol === "SUPPORT") {
                cantidadLegendarios = 5;
                itemsEspeciales.push({
                    id: 2055,
                    name: "Centinela de Control",
                    imageUrl: "https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/assets/items/icons2d/2055.png",
                    tags: ["Ward", "Consumable"]
                });
            }

            const buildLegendarios = elegirSinRepetir(poolItems, cantidadLegendarios);
            
            // 🚨 ACÁ ESTÁ LA MAGIA: .filter(Boolean) elimina cualquier "undefined" de la lista
            const buildCompleta = [botaElegida, ...buildLegendarios, ...itemsEspeciales].filter(Boolean);

            // --- LÓGICA DE RUNAS ---
            const keystonesValidas = runas.filter(r => runasTags[r.id]);
            let runaPrincipal, runaSecundaria;

            if (modoRunas === "troll") {
                const runasTroll = keystonesValidas.filter(r => runasTags[r.id] === "Troll");
                runaPrincipal = elegirSinRepetir(runasTroll, 1)[0];
            } 
            else if (modoRunas === "fullrandom") {
                runaPrincipal = elegirSinRepetir(keystonesValidas, 1)[0];
            } 
            else if (modoRunas === "offmeta") {
                let runasRaras = keystonesValidas.filter(r => runasTags[r.id] !== mejorCampeon.type && runasTags[r.id] !== "Troll");
                if (runasRaras.length === 0) runasRaras = keystonesValidas; 
                runaPrincipal = elegirSinRepetir(runasRaras, 1)[0];
            } 
            else {
                let runasRecomendadas = keystonesValidas.filter(r => runasTags[r.id] === mejorCampeon.type);
                if (runasRecomendadas.length === 0) {
                    runasRecomendadas = keystonesValidas.filter(r => runasTags[r.id] === "Mago" || runasTags[r.id] === "Tanque");
                }
                runaPrincipal = elegirSinRepetir(runasRecomendadas, 1)[0];
            }

            const runasSecundariasDisponibles = keystonesValidas.filter(r => r.id !== runaPrincipal.id);
            runaSecundaria = elegirSinRepetir(runasSecundariasDisponibles, 1)[0];

            setResultadoFinal({
                campeon: mejorCampeon,
                build: buildCompleta,
                runaPrincipal: runaPrincipal,
                runaSecundaria: runaSecundaria
            });
            
            setIsSpinning(false);
        }, 2000);
    };

    const ToggleSwitch = ({ isActive, onToggle }) => (
        <div 
            onClick={onToggle}
            style={{
                width: '50px', height: '26px', borderRadius: '15px',
                background: isActive ? 'var(--gold-main)' : '#333',
                border: '1px solid var(--gold-dark)',
                position: 'relative', cursor: 'pointer', transition: '0.3s',
                boxShadow: isActive ? '0 0 10px rgba(200,170,110,0.5)' : 'none'
            }}
        >
            <div style={{
                width: '20px', height: '20px', borderRadius: '50%',
                background: isActive ? 'var(--bg-dark)' : '#666',
                position: 'absolute', top: '2px',
                left: isActive ? '26px' : '2px',
                transition: '0.3s'
            }} />
        </div>
    );

    const toggleModo = (categoria, modo) => {
        if (categoria === 'items') setModoItems(modoItems === modo ? 'normal' : modo);
        if (categoria === 'campeon') setModoCampeon(modoCampeon === modo ? 'normal' : modo);
        if (categoria === 'runas') setModoRunas(modoRunas === modo ? 'normal' : modo);
    };

    const filasModos = [
        { id: 'normal', label: 'Normal' },
        { id: 'offmeta', label: 'Fuera de Meta' },
        { id: 'troll', label: 'Troll' },
        { id: 'fullrandom', label: 'Full Random' }
    ];

    return (
        <div style={{ width: '100%', maxWidth: '950px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <style>{`
                .glass-screen { position: relative; width: 160px; height: 90px; background: linear-gradient(180deg, #0a1428 0%, #010a13 100%); border: 3px solid var(--gold-dark); border-radius: 10px; overflow: hidden; box-shadow: inset 0 0 20px rgba(0,0,0,0.9), 0 5px 15px rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; }
                .slot-block { font-family: var(--font-title); color: var(--gold-main); font-size: 1.1rem; text-align: center; text-shadow: 0 0 10px rgba(200,170,110,0.5); transition: all 0.1s; }
                .blur-effect { filter: blur(2px); transform: translateY(5px); opacity: 0.7; }
                .glass-reflection { position: absolute; top: 0; left: 0; right: 0; height: 40%; background: linear-gradient(180deg, rgba(255,255,255,0.15) 0%, rgba(255,255,255,0) 100%); pointer-events: none; }
                .champion-slot { width: 100%; max-width: 800px; background: var(--bg-panel); border: 3px solid var(--gold-main); border-radius: 15px; padding: 25px; display: flex; gap: 20px; align-items: center; box-shadow: 0 0 30px rgba(200,170,110,0.2); transition: all 0.5s; }
                .item-box { width: 56px; height: 56px; border: 2px solid var(--gold-dark); border-radius: 5px; transition: transform 0.2s; cursor: help; }
                .item-box:hover { transform: scale(1.1); border-color: var(--magic-blue); z-index: 10; position: relative; }
                .boots-box { border: 2px solid var(--magic-blue) !important; }
                .config-table { display: grid; grid-template-columns: 120px repeat(3, 100px); gap: 15px; align-items: center; text-align: center; background: #1a1a1a; padding: 20px 30px; border-radius: 10px; border: 2px solid var(--gold-dark); margin-bottom: 30px; }
                .config-header { color: var(--gold-main); font-family: var(--font-title); font-size: 0.9rem; border-bottom: 1px solid var(--gold-dark); padding-bottom: 5px; }
                .config-row-label { color: var(--gold-light); text-align: left; font-size: 0.9rem; }
                .rune-box { display: flex; align-items: center; gap: 10px; margin-top: 15px; background: rgba(0,0,0,0.3); padding: 10px; border-radius: 8px; border: 1px solid var(--gold-dark); }
                .rune-img { width: 40px; height: 40px; border-radius: 50%; border: 2px solid var(--gold-main); }
            `}</style>

            <h2 style={{ fontFamily: 'var(--font-title)', color: 'var(--gold-main)', marginBottom: '20px', fontSize: '2rem' }}>
                Forja de Builds
            </h2>

            <select 
                value={rol} onChange={(e) => setRol(e.target.value)} disabled={isSpinning}
                style={{ padding: '10px', fontSize: '1rem', marginBottom: '20px', background: 'var(--bg-dark)', color: 'var(--gold-main)', border: '2px solid var(--gold-main)', borderRadius: '5px' }}
            >
                <option value="TOP">Top</option>
                <option value="JUNGLE">Jungla</option>
                <option value="MID">Mid</option>
                <option value="ADC">ADC</option>
                <option value="SUPPORT">Soporte</option>
            </select>

            <div className="config-table">
                <div></div>
                <div className="config-header">Ítems</div>
                <div className="config-header">Campeón</div>
                <div className="config-header">Runas</div>

                {filasModos.map((fila) => (
                    <div key={fila.id} style={{ display: 'contents' }}>
                        <div className="config-row-label">{fila.label}</div>
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <ToggleSwitch isActive={modoItems === fila.id} onToggle={() => toggleModo('items', fila.id)} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <ToggleSwitch isActive={modoCampeon === fila.id} onToggle={() => toggleModo('campeon', fila.id)} />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                            <ToggleSwitch isActive={modoRunas === fila.id} onToggle={() => toggleModo('runas', fila.id)} />
                        </div>
                    </div>
                ))}
            </div>

            <div style={{ display: 'flex', gap: '15px', background: '#1a1a1a', padding: '25px', border: '5px solid var(--gold-dark)', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.8)' }}>
                <SlotReel isSpinning={isSpinning} finalValue={attrs.danio} options={opcionesDanio} />
                <SlotReel isSpinning={isSpinning} finalValue={attrs.tipo} options={opcionesTipo} />
                <SlotReel isSpinning={isSpinning} finalValue={attrs.estilo} options={opcionesEstilo} />
            </div>

            <div style={{ fontSize: '2rem', color: 'var(--gold-dark)', margin: '15px 0' }}>▼</div>

            <div className="champion-slot" style={{ opacity: resultadoFinal ? 1 : 0.3 }}>
                {resultadoFinal ? (
                    <>
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
                            <img src={resultadoFinal.campeon.imageUrl} alt="Champ" style={{ width: '90px', height: '90px', borderRadius: '50%', border: '3px solid var(--gold-light)' }} />
                            <div className="rune-box">
                                <img src={resultadoFinal.runaPrincipal.imageUrl} title={`Principal: ${resultadoFinal.runaPrincipal.name}`} alt="Runa" className="rune-img" />
                                <img src={resultadoFinal.runaSecundaria.imageUrl} title={`Secundaria: ${resultadoFinal.runaSecundaria.name}`} alt="Runa" className="rune-img" style={{ opacity: 0.7, width: '30px', height: '30px' }} />
                            </div>
                        </div>
                        
                        <div style={{ flex: 1 }}>
                            <h3 style={{ color: 'var(--gold-main)', fontSize: '1.8rem', margin: 0 }}>{resultadoFinal.campeon.name}</h3>
                            <p style={{ color: 'var(--magic-blue)', margin: '5px 0 20px 0', fontSize: '0.9rem' }}>{resultadoFinal.campeon.title || ''}</p>
                            
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                               {resultadoFinal.build.map((item, i) => {
                                    if (!item) return null; // Protección extra
                                    const isBootSlot = i === 0;
                                    const isSpecial = item.tags?.includes("Ward") || item.tags?.includes("Consumable");

                                    return (
                                        <div key={i} style={{ position: 'relative' }}>
                                            <img 
                                                src={item.imageUrl} 
                                                alt={item.name} 
                                                title={item.name} 
                                                className={`item-box ${isBootSlot ? 'boots-box' : ''}`}
                                                style={isSpecial ? { borderColor: '#00ffcc', boxShadow: '0 0 10px rgba(0, 255, 204, 0.3)' } : {}}
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </>
                ) : (
                    <span style={{ color: 'var(--gold-dark)', fontSize: '1.2rem', fontFamily: 'var(--font-title)', width: '100%', textAlign: 'center' }}>Configurá los filtros y girá la palanca...</span>
                )}
            </div>

            <button className="btn-hextech" onClick={girarTragamonedas} disabled={isSpinning} style={{ marginTop: '30px', fontSize: '1.2rem', padding: '15px 50px', opacity: isSpinning ? 0.5 : 1 }}>
                {isSpinning ? 'Girando...' : '¡Tirar de la Palanca!'}
            </button>
        </div>
    );
}