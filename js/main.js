/*
    ----------------------------------------------
    ----------  /udemy.antonydev.tech/  ----------
    ----------  /curso-ia-web-local/  ------------
    ----------  /05-modelo-translate/  -----------
    ----------  /main.js  ------------------------
    ----------------------------------------------
*/

//@ts-check

(() => {

    /**
     * Referencia al modelo Translator disponible en window.
     * @type {typeof Translator | undefined}
     */
    // @ts-ignore
    const Translator = window.Translator;

    /** 
     * Instancia activa del traductor. 
     * @type {any | undefined}
     */
    let translator;

    /** 
     * Botón para traducir el texto. 
     * @type {HTMLButtonElement | null} 
     */
    const translateBtn = document.querySelector('#translate');


    // @ts-ignore
    /** 
     * Elemento {HTMLSectionElement} donde se mostrará el resultado de la traducción. 
     * @type {HTMLElement|null} 
     */
    
    const output = document.querySelector('#output');

    //  -----  Validar elementos del DOM  -----
    if (!translateBtn || !output) {
        throw new Error('❌ Faltan elementos en el DOM (verifica #translate y #output)');
    }

    //  ------------------------------------------------
    //  -----  Evento click del botón de traducir  -----
    //  ------------------------------------------------
    translateBtn.addEventListener('click', async () => {


        /**
         * Área de texto donde el usuario ingresa el texto a traducir.
         * @type {HTMLTextAreaElement | null}
         */
        const textInput = document.querySelector('#textInput');


         /**
         * Lenguaje de origen seleccionado por el usuario.
         * @type {HTMLSelectElement | null}
         */
        const sourceLangElem = document.querySelector('#sourceLang');


        /**
         * Lenguaje de destino seleccionado por el usuario.
         * @type {HTMLSelectElement | null}
         */
        const targetLangElem = document.querySelector('#targetLang');


        //  -----  Obtener valores de entrada  -----
        const text = textInput?.value.trim();
        const sourceLang = sourceLangElem?.value;
        const targetLang = targetLangElem?.value;


        //  -----  Validar entradas  -----
        if (!text) {
            alert('Por favor, ingresa un texto para traducir.');
            return;
        }

        if (sourceLang === targetLang) {
            output.textContent = '⚠️ Elige dos idiomas diferentes para traducir.';
            return;
        }

        //  -----  Verificar soporte del API de Traducciones  -----
        if (!Translator) {
            output.textContent = '⚠️ Tu navegador no soporta el API de Traducciones locales.';
            return;
        }

        //  -----  Mostrar estado inicial -----
        output.textContent = '🔍 Comprobando disponibilidad del traductor...';

        try {

            //  ---------------------------------------------------------------
            //  -----  Crear o reutilizar la instancia del traductor  -----
            //  ---------------------------------------------------------------
            if (
                !translator ||
                translator.sourceLanguage !== sourceLang ||
                translator.targetLanguage !== targetLang
            ) {

                /**
                 * Estado de disponibilidad del modelo de traducción.
                 * @type {"available" | "unavailable" | "downloadable"}
                 */
                const disponible = await Translator.availability({
                    sourceLanguage: sourceLang,
                    targetLanguage: targetLang,
                });

                if (disponible === "unavailable") {
                    output.textContent = '⚠️ El traductor no está disponible para los idiomas seleccionados.';
                    return;
                }

                //  -----  Crear la instancia del traductor  -----
                translator = await Translator.create({
                    
                    sourceLanguage: sourceLang,
                    targetLanguage: targetLang,

                    /**
                     * Monitorea el progreso de descarga del modelo local.
                     * @param {{ addEventListener: (event: string, callback: (e: ProgressEvent) => void) => void }} m
                     */
                    monitor(m) {
                        
                        m.addEventListener('downloadprogress', (e) => {
                            if (e.lengthComputable) {
                                const percent = Math.round((e.loaded / e.total) * 100);
                                output.textContent = `⏳ Descargando modelo de IA Local ${percent}%`;
                            }
                        });
                    }

                });


                //  -----  Esperar a que el traductor esté listo  -----
                if (translator.ready)
                    await translator.ready;
            }


            //  ------------------------------------------------
            //  -----  Traducir el texto ingresado  -----
            //  ------------------------------------------------
            output.textContent = '🕰️ Traduciendo';


            //  -----  Animación de puntos mientras se traduce  -----

            let dots = 0;

            /** 
             * Intervalo de animación de puntos (...) mientras se traduce.
             * @type {ReturnType<typeof setInterval>} 
             */
            
            const blinkInterval = setInterval(() => {
                dots = (dots + 1) % 4; // 0 → 1 → 2 → 3 → 0
                output.textContent = '🕰️ Traduciendo' + '.'.repeat(dots);
            }, 500);

            /**  
             * Texto traducido resultante.  
             * @type {string}  
             */
            const translated = await translator.translate(text);

            //  -----  Detener animación y mostrar resultado -----
            clearInterval(blinkInterval);
            output.textContent = translated;


        } catch (error) {
            output.textContent = '⚠️ Error al traducir el texto.';
            console.error('❌ Error al traducir:', error);
        }

    });

})();
