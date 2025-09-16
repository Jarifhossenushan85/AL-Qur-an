document.addEventListener('DOMContentLoaded', () => {
    const surahListDiv = document.querySelector('.surah-list');
    const quranDisplayDiv = document.getElementById('quran-display');

    // API endpoint for the list of all surahs from Al-Quran Cloud
    const allSurahsApi = 'https://api.alquran.cloud/v1/surah';

    // Function to fetch the list of all surahs
    const fetchSurahs = async () => {
        try {
            const response = await fetch(allSurahsApi);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            displaySurahs(data.data);
        } catch (error) {
            console.error('Error fetching surah list:', error);
            surahListDiv.innerHTML = `<p style="color:red; text-align:center;">تعذر تحميل قائمة السور. الرجاء المحاولة مرة أخرى.</p><p style="color:red; font-size: 0.8rem; text-align:center;">سبب المشكلة: ${error.message}</p>`;
        }
    };

    // Function to display the list of surahs in the sidebar
    const displaySurahs = (surahs) => {
        surahListDiv.innerHTML = '';
        surahs.forEach(surah => {
            const surahItem = document.createElement('div');
            surahItem.classList.add('surah-item');
            surahItem.innerHTML = `
                <div class="surah-number">${surah.number}.</div>
                <div class="surah-name-ar">${surah.name}</div>
                <div class="surah-name-en">${surah.englishName}</div>
            `;
            surahItem.addEventListener('click', () => {
                fetchSurahText(surah.number, surah.name);
            });
            surahListDiv.appendChild(surahItem);
        });
    };

    // Function to fetch the verses and translation of a specific surah
    const fetchSurahText = async (surahNumber, surahName) => {
        // API endpoint to fetch Arabic and translation data in one call
        const surahApi = `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,en.sahih`;
        
        quranDisplayDiv.innerHTML = `<h2 style="text-align:center;">${surahName}</h2><p style="text-align:center; font-size: 1.2rem;">جاري تحميل الآيات... قد يستغرق هذا بضع ثوانٍ للسور الطويلة.</p>`;
        
        try {
            const response = await fetch(surahApi);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const data = await response.json();
            
            if (data && data.data && data.data[0] && data.data[1]) {
                const arabicVerses = data.data[0].ayahs;
                const translationVerses = data.data[1].ayahs;
                displayAyahs(arabicVerses, translationVerses, surahName);
            } else {
                throw new Error('Invalid data format received from the API.');
            }
            
        } catch (error) {
            console.error('Error fetching Surah text and translation:', error);
            quranDisplayDiv.innerHTML = `<h2 style="text-align:center;">${surahName}</h2><p style="color:red; text-align:center;">تعذر تحميل السورة. الرجاء المحاولة مرة أخرى.</p><p style="text-align:center;">سبب المشكلة: ${error.message}</p>`;
        }
    };

    // Function to display the verses and translation in the main content area
    const displayAyahs = (arabicVerses, translationVerses, surahName) => {
        quranDisplayDiv.innerHTML = `<h2 style="text-align:center;">${surahName}</h2>`;
        
        // This is the correct, final logic: display every verse as it is received from the API
        arabicVerses.forEach((ayah, index) => {
            const translation = translationVerses[index];
            if (translation) {
                const ayahContainer = document.createElement('div');
                ayahContainer.classList.add('ayah-container');
                ayahContainer.innerHTML = `
                    <p class="ayah-text"><span>${ayah.text}</span> <span class="ayah-number">﴿${ayah.numberInSurah}﴾</span></p>
                    <p class="translation-text">${translation.text}</p>
                `;
                quranDisplayDiv.appendChild(ayahContainer);
            }
        });
        
        const endMessage = document.createElement('p');
        endMessage.style.textAlign = 'center';
        endMessage.style.fontSize = '1.5rem';
        endMessage.style.marginTop = '2rem';
        endMessage.innerHTML = 'صدق الله العظيم';
        quranDisplayDiv.appendChild(endMessage);
    };

    // Initial call to load the Surah list when the page loads
    fetchSurahs();
});