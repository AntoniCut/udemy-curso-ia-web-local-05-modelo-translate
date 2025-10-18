/*
    ----------------------------------------------
    ----------  /udemy.antonydev.tech/  ----------
    ----------  /curso-ia-web-local/  ------------
    ----------  /05-modelo-translate/  -----------
    ----------  /main.js  ------------------------
    ----------------------------------------------
*/



(() => {



    /**     
     * @type {object}
     * @description Instancia del traductor
     */
    let translator;

    /**
     * @type {HTMLButtonElement}
     * @description Botón para traducir el texto
     */
    const translateBtn = document.querySelector('#translate');

    /**
     * @type {HTMLSectionElement}
     * @description Elemento donde se mostrará el resultado de la traducción
     */
    const output = document.querySelector('#output');



    //  ------------------------------------------------
    //  -----  Evento click del botón de traducir  -----
    //  ------------------------------------------------

    translateBtn.addEventListener('click', async () => {


        /**
         * @type {string}
         * @description Texto a traducir
         */
        const text = document.querySelector('#textInput').value.trim();

        /**
         * @type {string}
         * @description Lenguaje de origen
         */
        const sourceLang = document.querySelector('#sourceLang').value;

        /**
         * @type {string}
         * @description Lenguaje de destino
         */
        const targetLang = document.querySelector('#targetLang').value;


        //  -----  Validar entradas  -----
        if (!text) {
            alert('Por favor, ingresa un texto para traducir.');
            return;
        }


        //  -----  Verificar que los idiomas sean diferentes  -----
        if (sourceLang === targetLang) {
            output.textContent = 'Elige 2 idiomas diferentes para traducir.';
        }


        //  -----  Verificar soporte del API de Traducciones  -----
        if (!('Translator' in self)) {
            output.textContent = '⚠️ - Tu navegador no soporta el API de Traducciones...';
            return;
        }


        //  ---------------------------------------------------------------
        //  -----  Crear instancia del traductor y traducir el texto  -----
        //  ---------------------------------------------------------------

        try {

            //  -----  comprobar disponibilidad y crear objeto del translator  -----
            if (!translator || translator.sourceLanguage !== sourceLang || translator.targetLanguage !== targetLang) {

                /**
                 * @type {string} 
                 * @description Estado de disponibilidad del traductor.
                 */
                const disponible = await Translator.availability({
                    
                    sourceLanguage: sourceLang,
                    targetLanguage: targetLang

                });


                if (disponible === "unavailable") {

                    output.textContent = '⚠️ - Lo siento, El traductor no está disponible para los idiomas seleccionados.';
                    return;
                }

                translator = await Translator.create({
                    
                    sourceLanguage: sourceLang,
                    targetLanguage: targetLang,

                    monitor(m) {

                        m.addEventListener('downloadprogress', e => {

                            const percent = Math.round((e.loaded / e.total) * 100);
                            output.textContent = `⏳ Descargando modelo de IA Local ${percent}%`;

                        });
                    }

                });


                //  -----  Esperar a que el traductor esté listo  -----
                if (translator.ready)
                    await translator.ready;

            }


            //  -----  Generar el contenido  -----
            output.textContent = '🕰️ Traduciendo';


            //  -----  Crear animación con puntos (...)  -----
            let dots = 0;
            const blinkInterval = setInterval(() => {
                dots = (dots + 1) % 4; // 0 → 1 → 2 → 3 → 0
                output.textContent = '🕰️ Traduciendo' + '.'.repeat(dots);
            }, 500);


            //  -----  Traducir el texto  -----
            /**
             * @type {string}
             * @description Texto traducido
             */
            const translated = await translator.translate(text);
            
            output.textContent = translated;


            //  -----  Detener animación cuando termina  -----
            clearInterval(blinkInterval);

        }


        catch (error) {

            output.textContent = ' ⚠️ - Error al traducir el texto.';
            console.error('Error al traducir:', error);
            return;

        }


    });



})();
