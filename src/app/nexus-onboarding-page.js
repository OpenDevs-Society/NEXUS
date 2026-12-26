const T = function (tr, en) {
    return window.nexusT ? window.nexusT(tr, en) : tr;
  };

  const slides = [
    {
      subtitleTr: "Geleceğin Evi",
      subtitleEn: "Home of the Future",
      image: "assets/photos/photo-1600607687939-ce8a6c25118c.jpg",
      descTr: "Yapay zeka ile evinizi akıllıca yönetin, enerjiden tasarruf edin ve konforunuzu artırın.",
      descEn: "Manage your home smartly with AI, save energy and increase your comfort."
    },
    {
      subtitleTr: "Akıllı Kontrol",
      subtitleEn: "Smart Control",
      image: "assets/photos/photo-1518770660439-4636190af475.jpg",
      descTr: "Tüm cihazlarınızı tek bir merkezden, sesinizle veya otomatik senaryolarla yönetin.",
      descEn: "Manage all your devices from one place, with your voice or with automatic scenarios."
    },
    {
      subtitleTr: "Kişisel Asistan",
      subtitleEn: "Personal Assistant",
      image: "assets/photos/photo-1466692476868-aef1dfb1e735.jpg",
      descTr: "NEXUS AI alışkanlıklarınızı öğrenir ve evinizi size özel mükemmel bir yaşam alanına dönüştürür.",
      descEn: "NEXUS AI learns your habits and turns your home into a living space made just for you."
    }
  ];

  let currentIndex = 0;

  const subtitleEl = document.getElementById('slide-subtitle');
  const imageEl = document.getElementById('slide-image');
  const bgEl = document.getElementById('slide-bg');
  const descEl = document.getElementById('slide-desc');
  const indicatorsEl = document.getElementById('indicators');
  const nextBtn = document.getElementById('next-btn');
  const skipBtn = document.getElementById('skip-btn');

  // Dikey fotoğrafta kırpma yerine tam gösterim: arkaya aynı fotoğrafın
  // bulanık kopyası konur, yatay fotoğraflar olduğu gibi kaplamaya devam eder.
  imageEl.addEventListener('load', function () {
    const portrait = imageEl.naturalHeight > imageEl.naturalWidth;
    imageEl.classList.toggle('img-portrait', portrait);
    bgEl.src = imageEl.src;
    bgEl.classList.toggle('active', portrait);
  });

  function renderSlide(index, immediate) {
    function apply() {
      const slide = slides[index];
      subtitleEl.textContent = T(slide.subtitleTr, slide.subtitleEn);
      imageEl.src = slide.image;
      descEl.textContent = T(slide.descTr, slide.descEn);

      // Update indicators
      let indHtml = "";
      for (let i = 0; i < slides.length; i++) {
        if (i === index) {
          indHtml += '<div class="h-2 rounded-full transition-all duration-300 w-6 bg-[#4C7DFF]"></div>';
        } else {
          indHtml += '<div class="h-2 rounded-full transition-all duration-300 w-2 bg-slate-300"></div>';
        }
      }
      indicatorsEl.innerHTML = indHtml;

      // Update buttons
      if (index === slides.length - 1) {
        nextBtn.textContent = T("Hemen Başla", "Get Started");
        skipBtn.classList.add("hidden");
      } else {
        nextBtn.textContent = T("İleri", "Next");
        skipBtn.textContent = T("Geç", "Skip");
        skipBtn.classList.remove("hidden");
      }

      // Fade in
      subtitleEl.classList.remove('nx-fade-out');
      imageEl.classList.remove('nx-fade-out');
      descEl.classList.remove('nx-fade-out');
    }
    if (immediate) { apply(); return; }
    // Fade out
    subtitleEl.classList.add('nx-fade-out');
    imageEl.classList.add('nx-fade-out');
    descEl.classList.add('nx-fade-out');
    setTimeout(apply, 200);
  }

  function nextSlide() {
    if (currentIndex < slides.length - 1) {
      currentIndex++;
      renderSlide(currentIndex);
    } else {
      goToLogin();
    }
  }

  function goToLogin() {
    window.location.replace('nexus-login.html');
  }

  // Preload images for smooth transition
  slides.forEach(function(s) {
    const img = new Image();
    img.src = s.image;
  });

  // Init
  document.title = T('Nexus AI: Karşılama', 'Nexus AI: Welcome');
  skipBtn.textContent = T('Geç', 'Skip');
  renderSlide(0, true);
    document.getElementById('skip-btn').addEventListener('click', goToLogin);
    document.getElementById('next-btn').addEventListener('click', nextSlide);
