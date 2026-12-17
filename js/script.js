const runEldoradoApp = () => {

    const debounce = (func, wait = 20, immediate = true) => {
        let timeout;
        return function() {
            const context = this, args = arguments;
            const later = function() {
                timeout = null;
                if (!immediate) func.apply(context, args);
            };
            const callNow = immediate && !timeout;
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
            if (callNow) func.apply(context, args);
        };
    };

    const throttle = (func, limit = 50) => {
        let inThrottle;
        return function() {
            const args = arguments;
            const context = this;
            if (!inThrottle) {
                func.apply(context, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    };

    let packageData = null;
    let ranchoMoved = false;
    let galleryMoved = false;

    const FOCUSABLE_SELECTOR = [
        'a[href]',
        'button:not([disabled])',
        'input:not([disabled])',
        'select:not([disabled])',
        'textarea:not([disabled])',
        '[tabindex]:not([tabindex="-1"])'
    ].join(', ');

    const isReducedMotion = () =>
        Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    const trapFocusInContainer = (e, container) => {
        if (!container || e.key !== 'Tab') return;
        const focusables = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
            (el) => !el.hasAttribute('hidden') && (el.offsetParent !== null || el.getClientRects().length > 0)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && (document.activeElement === first || !container.contains(document.activeElement))) {
            e.preventDefault();
            last.focus();
        } else if (!e.shiftKey && (document.activeElement === last || !container.contains(document.activeElement))) {
            e.preventDefault();
            first.focus();
        }
    };

    const initHeroVideoPoster = () => {
        const heroVideo = document.querySelector('.hero-video');
        if (heroVideo && window.innerWidth <= 768) {
            heroVideo.poster = 'assets/images/hero_bg_mobile.webp';
        }
    };

    const initLocalDevCleanLinks = () => {
        const host = window.location.hostname || '';
        const isLocal =
            window.location.protocol === 'file:' ||
            host === 'localhost' ||
            host === '127.0.0.1' ||
            host === '[::1]';
        if (!isLocal) return;

        const cleanRoutes = new Set([
            'about',
            'contact',
            'privacy',
            'terms',
            'refund',
            'guia-de-pesca-foz-do-areia',
            'pesca-de-dourado-foz-do-areia',
            'pacotes-de-pesca-foz-do-areia',
            'como-chegar-foz-do-areia'
        ]);

        const rewriteHref = (href) => {
            if (!href || !href.startsWith('/') || href.startsWith('//')) return null;
            const hashIdx = href.indexOf('#');
            const pathPart = (hashIdx === -1 ? href : href.slice(0, hashIdx)).replace(/^\/+|\/+$/g, '');
            const hashPart = hashIdx === -1 ? '' : href.slice(hashIdx);
            if (pathPart === '') return `index.html${hashPart}`;
            if (cleanRoutes.has(pathPart)) return `${pathPart}.html${hashPart}`;
            return null;
        };

        document.querySelectorAll('a[href^="/"]').forEach((anchor) => {
            const rewritten = rewriteHref(anchor.getAttribute('href'));
            if (rewritten) {
                anchor.setAttribute('href', rewritten);
            }
        });

        document.addEventListener('click', (e) => {
            const anchor = e.target && e.target.closest ? e.target.closest('a[href^="/"]') : null;
            if (!anchor) return;
            const rewritten = rewriteHref(anchor.getAttribute('href'));
            if (rewritten) {
                anchor.setAttribute('href', rewritten);
            }
        }, true);
    };

    const init = () => {
        initLocalDevCleanLinks();
        initHeroVideoPoster();
        initNavigation();
        initScrollEffects();
        initModals();
        initCarousels();
        initGSAPAnimations();
    };

    const initNavigation = () => {
        const header = document.getElementById('main-header');
        const mobileMenuBtn = document.getElementById('mobile-menu-btn');
        const navbarLinks = document.querySelector('.nav-links');
        const navActionLinks = document.querySelectorAll('.nav-links a');

        if (!mobileMenuBtn || !navbarLinks) return;

        const setMenuOpen = (isOpen, restoreFocus = false) => {
            navbarLinks.classList.toggle('active', isOpen);
            mobileMenuBtn.classList.toggle('open', isOpen);
            mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            mobileMenuBtn.setAttribute(
                'aria-label',
                isOpen ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
            );
            if (!isOpen && restoreFocus) {
                mobileMenuBtn.focus();
            }
        };

        setMenuOpen(false, false);

        mobileMenuBtn.addEventListener('click', () => {
            const isOpen = !navbarLinks.classList.contains('active');
            setMenuOpen(isOpen, false);
        });

        navActionLinks.forEach(link => {
            link.addEventListener('click', () => {
                setMenuOpen(false, false);
            });
        });

        document.addEventListener('click', (e) => {
            if (!navbarLinks.classList.contains('active')) return;
            if (header && !header.contains(e.target)) {
                setMenuOpen(false, false);
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && navbarLinks.classList.contains('active')) {
                setMenuOpen(false, true);
            }
        });
    };

    const initScrollEffects = () => {
        const header = document.getElementById('main-header');
        const hasHero = Boolean(document.getElementById('hero'));
        const sections = Array.from(document.querySelectorAll('section'));
        const navItems = Array.from(document.querySelectorAll('.nav-link'));

        const handleScroll = throttle(() => {
            const scrollY = window.scrollY;

            if (header && hasHero) {
                if (scrollY > 50) {
                    header.classList.remove('header-transparent');
                    header.classList.add('header-scrolled');
                } else {
                    header.classList.remove('header-scrolled');
                    header.classList.add('header-transparent');
                }
            }

            if (!sections.length) return;

            let currentSection = '';
            for (let i = sections.length - 1; i >= 0; i--) {
                const section = sections[i];
                if (scrollY >= (section.offsetTop - 150)) {
                    currentSection = section.getAttribute('id');
                    break;
                }
            }

            if (currentSection) {
                navItems.forEach(item => {
                    if (item.getAttribute('href') === `#${currentSection}`) {
                        if (!item.classList.contains('active')) item.classList.add('active');
                    } else {
                        if (item.classList.contains('active')) item.classList.remove('active');
                    }
                });
            }
        }, 50);

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
    };

    const initModals = () => {
        const lightbox = document.getElementById('lightbox');
        const lightboxImg = document.getElementById('lightbox-img');
        const lightboxVideoContainer = document.getElementById('lightbox-video-container');
        const lightboxIframe = document.getElementById('lightbox-iframe');
        const lightboxVideo = document.getElementById('lightbox-video');
        const lightboxConsentGate = document.getElementById('lightbox-consent-gate');
        const lightboxConsentTitle = document.getElementById('lightbox-consent-title');
        const lightboxConsentDesc = document.getElementById('lightbox-consent-desc');
        const lightboxConsentAllow = document.getElementById('lightbox-consent-allow');
        const lightboxExternalLink = document.getElementById('lightbox-external-link');
        const closeBtn = document.getElementById('lightbox-close-btn');
        const lightboxPrevBtn = document.getElementById('lightbox-prev-btn');
        const lightboxNextBtn = document.getElementById('lightbox-next-btn');
        const lightboxBottomBar = document.getElementById('lightbox-bottom-bar');
        const lightboxBarPrev = document.getElementById('lightbox-bar-prev');
        const lightboxBarNext = document.getElementById('lightbox-bar-next');
        const lightboxCounter = document.getElementById('lightbox-counter');

        let currentLightboxItems = [];
        let currentLightboxIndex = 0;
        let isLightboxCarouselActive = false;
        let activePendingVideo = null;
        let lastLightboxTrigger = null;
        let lastDetailsTrigger = null;

        const detailsModal = document.getElementById('details-modal');
        const detailsModalTag = document.getElementById('details-modal-tag');
        const detailsModalTitle = document.getElementById('details-modal-title');
        const detailsModalBody = document.getElementById('details-modal-body');
        const detailsCloseBtn = document.getElementById('details-close-btn');
        const detailsWhatsappBtn = document.getElementById('btn-whatsapp-modal-reservar');

        const unlockScrollIfSafe = () => {
            const cookieModal = document.getElementById('cookie-modal');
            const cookieOpen = Boolean(cookieModal && cookieModal.classList.contains('active'));
            const lbOpen = Boolean(lightbox && lightbox.classList.contains('active'));
            const detOpen = Boolean(detailsModal && detailsModal.classList.contains('active'));
            if (!cookieOpen && !lbOpen && !detOpen) {
                document.body.style.overflow = '';
                document.documentElement.style.overflow = '';
            }
        };

        if (detailsModal) {
            fetch('data/packages.json')
                .then(res => {
                    if (!res.ok) throw new Error("HTTP error " + res.status);
                    return res.json();
                })
                .then(data => {
                    packageData = data;
                })
                .catch(err => console.error("Erro ao carregar dados dos pacotes:", err));
        }

        const openDetailsModal = (packageKey, triggerEl) => {
            if (!detailsModal || !packageData) return;
            const details = packageData[packageKey];
            if (details) {
                lastDetailsTrigger = triggerEl || document.activeElement;
                if (detailsModalTag) detailsModalTag.textContent = details.tag;
                if (detailsModalTitle) detailsModalTitle.textContent = details.title;
                if (detailsModalBody) detailsModalBody.innerHTML = details.body;
                if (detailsWhatsappBtn) {
                    const msg = `Olá! Gostaria de consultar datas e reservar o ${details.title} (${details.tag}) na Eldorado Lake.`;
                    detailsWhatsappBtn.href = `https://wa.me/5542999162340?text=${encodeURIComponent(msg)}`;
                }
                detailsModal.style.display = 'flex';
                detailsModal.classList.add('active');
                detailsModal.setAttribute('aria-hidden', 'false');
                document.body.style.overflow = 'hidden';
                document.documentElement.style.overflow = 'hidden';

                window.setTimeout(() => {
                    if (detailsCloseBtn) detailsCloseBtn.focus();
                }, 20);
            }
        };

        const closeDetailsModal = () => {
            if (detailsModal) {
                detailsModal.style.display = 'none';
                detailsModal.classList.remove('active');
                detailsModal.setAttribute('aria-hidden', 'true');
            }
            unlockScrollIfSafe();
            if (lastDetailsTrigger && typeof lastDetailsTrigger.focus === 'function' && document.contains(lastDetailsTrigger)) {
                lastDetailsTrigger.focus();
            }
            lastDetailsTrigger = null;
        };

        document.querySelectorAll('.btn-open-flyer').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const packageKey = btn.getAttribute('data-package');
                if (packageKey) {
                    openDetailsModal(packageKey, btn);
                }
            });
        });

        document.querySelectorAll('.package-card-3d').forEach(card => {
            card.addEventListener('click', (e) => {
                if (e.target.closest('.btn-open-flyer') || e.target.closest('a, button')) return;
                const packageKey = card.getAttribute('data-package');
                if (packageKey) {
                    const fallbackBtn = card.querySelector('.btn-open-flyer') || card;
                    openDetailsModal(packageKey, fallbackBtn);
                }
            });
        });

        if (detailsCloseBtn) {
            detailsCloseBtn.addEventListener('click', closeDetailsModal);
        }
        if (detailsModal) {
            detailsModal.addEventListener('click', (e) => {
                if (e.target === detailsModal) closeDetailsModal();
            });
        }

        const updateLightboxDisplay = (index) => {
            if (!currentLightboxItems.length) return;
            if (index < 0) index = currentLightboxItems.length - 1;
            if (index >= currentLightboxItems.length) index = 0;

            currentLightboxIndex = index;
            const currentItem = currentLightboxItems[currentLightboxIndex];

            if (lightboxCounter) {
                lightboxCounter.textContent = `${currentLightboxIndex + 1} / ${currentLightboxItems.length}`;
            }

            // Preload next and prev for instant sliding
            const nextIdx = (currentLightboxIndex + 1) % currentLightboxItems.length;
            const prevIdx = (currentLightboxIndex - 1 + currentLightboxItems.length) % currentLightboxItems.length;
            if (currentLightboxItems[nextIdx] && currentLightboxItems[nextIdx].src) {
                const pNext = new Image();
                pNext.src = currentLightboxItems[nextIdx].src;
            }
            if (currentLightboxItems[prevIdx] && currentLightboxItems[prevIdx].src) {
                const pPrev = new Image();
                pPrev.src = currentLightboxItems[prevIdx].src;
            }

            lightboxImg.src = currentItem.src;
            lightboxImg.alt = currentItem.alt || 'Foto Ampliada Eldorado Lake';
            lightboxImg.style.opacity = '1';
        };

        const openLightboxGallery = (items, startIndex, triggerEl) => {
            if (!lightbox || !lightboxImg || !lightboxVideoContainer) return;
            lastLightboxTrigger = triggerEl || document.activeElement;
            activePendingVideo = null;
            currentLightboxItems = items;
            currentLightboxIndex = startIndex;
            isLightboxCarouselActive = items.length > 1;

            if (lightboxConsentGate) lightboxConsentGate.setAttribute('hidden', '');
            if (lightboxIframe) {
                lightboxIframe.src = '';
                lightboxIframe.style.display = 'none';
            }
            if (lightboxVideo) {
                lightboxVideo.pause();
                lightboxVideo.src = '';
                lightboxVideo.style.display = 'none';
            }
            lightboxVideoContainer.classList.remove('portrait-video');

            lightboxImg.style.display = 'block';
            lightboxVideoContainer.style.display = 'none';

            if (isLightboxCarouselActive) {
                if (lightboxPrevBtn) lightboxPrevBtn.style.display = 'flex';
                if (lightboxNextBtn) lightboxNextBtn.style.display = 'flex';
                if (lightboxBottomBar) lightboxBottomBar.style.display = 'flex';
            } else {
                if (lightboxPrevBtn) lightboxPrevBtn.style.display = 'none';
                if (lightboxNextBtn) lightboxNextBtn.style.display = 'none';
                if (lightboxBottomBar) lightboxBottomBar.style.display = 'none';
            }

            updateLightboxDisplay(currentLightboxIndex);
            lightbox.style.display = 'flex';
            lightbox.classList.add('active');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';

            window.setTimeout(() => {
                if (closeBtn) closeBtn.focus();
            }, 20);
        };

        const bindSlideActivation = (slides, onActivate) => {
            slides.forEach((slide, idx) => {
                slide.addEventListener('click', () => onActivate(slide, idx));
                slide.addEventListener('keydown', (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onActivate(slide, idx);
                    }
                });
            });
        };

        // Rancho slide click handlers
        const ranchoSlides = Array.from(document.querySelectorAll('#rancho-carousel .carousel-slide'));
        bindSlideActivation(ranchoSlides, (slide, idx) => {
            const container = document.getElementById('rancho-carousel');
            if (container && container.dataset.moved === 'true') return;
            const items = ranchoSlides.map((s, i) => {
                const img = s.querySelector('img');
                return {
                    src: s.getAttribute('data-full') || (img ? (img.getAttribute('data-src') || img.src) : ''),
                    alt: img ? img.alt : `Estrutura do Rancho ${i + 1}`
                };
            });
            openLightboxGallery(items, idx, slide);
        });

        // Barco slide click handlers
        const barcoSlides = Array.from(document.querySelectorAll('#barco-carousel .carousel-slide'));
        bindSlideActivation(barcoSlides, (slide, idx) => {
            const container = document.getElementById('barco-carousel');
            if (container && container.dataset.moved === 'true') return;
            const items = barcoSlides.map((s, i) => {
                const img = s.querySelector('img');
                return {
                    src: s.getAttribute('data-full') || (img ? (img.getAttribute('data-src') || img.src) : ''),
                    alt: img ? img.alt : `Embarcação de Pesca ${i + 1}`
                };
            });
            openLightboxGallery(items, idx, slide);
        });

        // Galeria slide click handlers
        const galeriaSlides = Array.from(document.querySelectorAll('.gallery-slide'));
        bindSlideActivation(galeriaSlides, (slide, idx) => {
            if (galleryMoved) {
                galleryMoved = false;
                return;
            }
            const items = galeriaSlides.map((s, i) => {
                const img = s.querySelector('img');
                return {
                    src: s.getAttribute('data-full') || (img ? (img.getAttribute('data-src') || img.src) : ''),
                    alt: img ? img.alt : `Galeria Eldorado Lake ${i + 1}`
                };
            });
            openLightboxGallery(items, idx, slide);
        });

        const handlePrevImage = (e) => {
            if (e) {
                e.stopPropagation();
                if (e.cancelable) e.preventDefault();
            }
            updateLightboxDisplay(currentLightboxIndex - 1);
        };

        const handleNextImage = (e) => {
            if (e) {
                e.stopPropagation();
                if (e.cancelable) e.preventDefault();
            }
            updateLightboxDisplay(currentLightboxIndex + 1);
        };

        if (lightboxPrevBtn) lightboxPrevBtn.addEventListener('click', handlePrevImage);
        if (lightboxNextBtn) lightboxNextBtn.addEventListener('click', handleNextImage);
        if (lightboxBarPrev) {
            lightboxBarPrev.addEventListener('click', handlePrevImage);
            lightboxBarPrev.addEventListener('touchend', (e) => e.stopPropagation(), { passive: true });
        }
        if (lightboxBarNext) {
            lightboxBarNext.addEventListener('click', handleNextImage);
            lightboxBarNext.addEventListener('touchend', (e) => e.stopPropagation(), { passive: true });
        }

        if (lightboxBottomBar) {
            lightboxBottomBar.addEventListener('click', (e) => e.stopPropagation());
            lightboxBottomBar.addEventListener('touchstart', (e) => e.stopPropagation(), { passive: true });
            lightboxBottomBar.addEventListener('touchend', (e) => e.stopPropagation(), { passive: true });
        }

        if (lightboxImg) {
            lightboxImg.addEventListener('click', (e) => e.stopPropagation());
        }
        if (lightboxVideoContainer) {
            lightboxVideoContainer.addEventListener('click', (e) => e.stopPropagation());
        }

        // Touch swipe gestures for mobile Lightbox
        let lbTouchStartX = 0;
        let lbTouchStartY = 0;
        let lbTouchStartTime = 0;
        if (lightbox) {
            lightbox.addEventListener('touchstart', (e) => {
                if (e.touches.length === 1) {
                    lbTouchStartX = e.touches[0].clientX;
                    lbTouchStartY = e.touches[0].clientY;
                    lbTouchStartTime = Date.now();
                }
            }, { passive: true });

            lightbox.addEventListener('touchend', (e) => {
                if (!isLightboxCarouselActive) return;
                if (e.target.closest('#lightbox-bottom-bar') || e.target.closest('.lightbox-close') || e.target.closest('.lightbox-nav-btn')) return;

                if (e.changedTouches.length === 1) {
                    const deltaX = lbTouchStartX - e.changedTouches[0].clientX;
                    const deltaY = lbTouchStartY - e.changedTouches[0].clientY;
                    const elapsed = Date.now() - lbTouchStartTime;

                    // Horizontal swipe: change photo
                    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY) && elapsed < 600) {
                        if (deltaX > 0) {
                            updateLightboxDisplay(currentLightboxIndex + 1);
                        } else {
                            updateLightboxDisplay(currentLightboxIndex - 1);
                        }
                    }
                    // Vertical swipe down: dismiss
                    else if (deltaY < -70 && Math.abs(deltaY) > Math.abs(deltaX) && elapsed < 500) {
                        closeLightbox();
                    }
                }
            }, { passive: true });
        }

        const showVideoConsentGate = (videoData) => {
            if (!lightboxVideoContainer || !lightboxIframe || !lightboxVideo) return;
            lightboxVideo.style.display = 'none';
            lightboxVideo.pause();
            lightboxVideo.src = '';
            lightboxIframe.src = '';
            lightboxIframe.style.display = 'none';
            lightboxVideoContainer.classList.remove('portrait-video');

            if (lightboxConsentTitle) {
                lightboxConsentTitle.textContent = `Conteúdo do ${videoData.provider} bloqueado por privacidade`;
            }
            if (lightboxConsentDesc) {
                lightboxConsentDesc.textContent = `Para assistir "${videoData.title}" aqui, autorize mídias externas (${videoData.provider} pode registrar seu IP e usar cookies próprios).`;
            }
            if (lightboxExternalLink) {
                lightboxExternalLink.href = videoData.externalUrl || videoData.videoSrc;
                lightboxExternalLink.textContent = `Abrir no ${videoData.provider}`;
            }
            if (lightboxConsentGate) {
                lightboxConsentGate.removeAttribute('hidden');
            }
            window.setTimeout(() => {
                if (lightboxConsentAllow) lightboxConsentAllow.focus();
                else if (closeBtn) closeBtn.focus();
            }, 20);
        };

        const renderVideoEmbed = (videoData) => {
            if (!lightboxVideoContainer || !lightboxIframe || !lightboxVideo || !videoData) return;
            if (lightboxConsentGate) lightboxConsentGate.setAttribute('hidden', '');
            lightboxVideo.style.display = 'none';
            lightboxVideo.pause();
            lightboxVideo.src = '';
            lightboxIframe.style.display = 'block';
            lightboxIframe.title = `Reprodutor ${videoData.provider}: ${videoData.title}`;
            lightboxIframe.src = videoData.videoSrc;

            if (videoData.videoSrc && videoData.videoSrc.includes('instagram.com')) {
                lightboxVideoContainer.classList.add('portrait-video');
            } else {
                lightboxVideoContainer.classList.remove('portrait-video');
            }
        };

        const openVideoCard = (card) => {
            if (!lightbox || !lightboxIframe || !lightboxVideo || !lightboxVideoContainer) return;
            lastLightboxTrigger = card;
            const videoSrc = card.getAttribute('data-video-src') || '';
            const externalUrl = card.getAttribute('data-external-url') || videoSrc;
            const provider = card.getAttribute('data-provider') || 'Site Externo';
            const titleEl = card.querySelector('.video-info h3');
            const title = titleEl ? titleEl.textContent.trim() : 'Vídeo Eldorado Lake';
            const isLocalVideo = Boolean(
                videoSrc && (videoSrc.endsWith('.mp4') || !videoSrc.includes('//') || videoSrc.startsWith('assets/'))
            );

            isLightboxCarouselActive = false;
            currentLightboxItems = [];
            if (lightboxPrevBtn) lightboxPrevBtn.style.display = 'none';
            if (lightboxNextBtn) lightboxNextBtn.style.display = 'none';
            if (lightboxBottomBar) lightboxBottomBar.style.display = 'none';

            if (lightboxImg) lightboxImg.style.display = 'none';
            lightboxVideoContainer.style.display = 'block';
            lightbox.style.display = 'flex';
            lightbox.classList.add('active');
            lightbox.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
            document.documentElement.style.overflow = 'hidden';

            if (isLocalVideo) {
                activePendingVideo = null;
                if (lightboxConsentGate) lightboxConsentGate.setAttribute('hidden', '');
                lightboxIframe.style.display = 'none';
                lightboxIframe.src = '';
                lightboxVideo.style.display = 'block';
                lightboxVideo.src = videoSrc;

                const handleMetadata = () => {
                    if (lightboxVideo.videoHeight > lightboxVideo.videoWidth) {
                        lightboxVideoContainer.classList.add('portrait-video');
                    } else {
                        lightboxVideoContainer.classList.remove('portrait-video');
                    }
                    lightboxVideo.removeEventListener('loadedmetadata', handleMetadata);
                };
                lightboxVideo.addEventListener('loadedmetadata', handleMetadata);
                lightboxVideo.play().catch(() => {});
                window.setTimeout(() => {
                    if (closeBtn) closeBtn.focus();
                }, 20);
                return;
            }

            activePendingVideo = { videoSrc, externalUrl, provider, title };
            const hasMediaConsent = Boolean(
                window.EldoradoConsent && typeof window.EldoradoConsent.hasConsent === 'function'
                    ? window.EldoradoConsent.hasConsent('externalMedia')
                    : false
            );

            if (hasMediaConsent) {
                renderVideoEmbed(activePendingVideo);
                window.setTimeout(() => {
                    if (closeBtn) closeBtn.focus();
                }, 20);
            } else {
                showVideoConsentGate(activePendingVideo);
            }
        };

        document.querySelectorAll('.video-card').forEach(card => {
            card.addEventListener('click', () => openVideoCard(card));
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openVideoCard(card);
                }
            });
        });

        if (lightboxConsentAllow) {
            lightboxConsentAllow.addEventListener('click', () => {
                if (window.EldoradoConsent && typeof window.EldoradoConsent.grantCategory === 'function') {
                    window.EldoradoConsent.grantCategory('externalMedia');
                }
                if (activePendingVideo) {
                    renderVideoEmbed(activePendingVideo);
                    if (closeBtn) closeBtn.focus();
                }
            });
        }

        window.addEventListener('eldorado:consent-changed', (e) => {
            if (!lightbox || !lightbox.classList.contains('active') || !activePendingVideo) return;
            const allowed = Boolean(e && e.detail && e.detail.state && e.detail.state.externalMedia);
            if (allowed) {
                renderVideoEmbed(activePendingVideo);
            } else {
                showVideoConsentGate(activePendingVideo);
            }
        });

        const closeLightbox = () => {
            if (lightbox) {
                lightbox.style.display = 'none';
                lightbox.classList.remove('active');
                lightbox.setAttribute('aria-hidden', 'true');
            }
            if (lightboxImg) lightboxImg.src = '';
            if (lightboxPrevBtn) lightboxPrevBtn.style.display = 'none';
            if (lightboxNextBtn) lightboxNextBtn.style.display = 'none';
            if (lightboxBottomBar) lightboxBottomBar.style.display = 'none';
            if (lightboxConsentGate) lightboxConsentGate.setAttribute('hidden', '');
            isLightboxCarouselActive = false;
            currentLightboxItems = [];
            activePendingVideo = null;

            if (lightboxIframe) {
                lightboxIframe.src = '';
                lightboxIframe.style.display = 'none';
            }
            if (lightboxVideo) {
                lightboxVideo.pause();
                lightboxVideo.src = '';
                lightboxVideo.style.display = 'none';
            }
            if (lightboxVideoContainer) lightboxVideoContainer.classList.remove('portrait-video');
            unlockScrollIfSafe();
            if (lastLightboxTrigger && typeof lastLightboxTrigger.focus === 'function' && document.contains(lastLightboxTrigger)) {
                lastLightboxTrigger.focus();
            }
            lastLightboxTrigger = null;
        };

        if (closeBtn) {
            closeBtn.addEventListener('click', closeLightbox);
        }
        if (lightbox) {
            lightbox.addEventListener('click', (e) => {
                if (e.target === lightbox || e.target.classList.contains('lightbox-content-wrapper') || e.target.id === 'lightbox-content-wrapper') {
                    closeLightbox();
                }
            });
        }

        document.addEventListener('keydown', (e) => {
            const cookieModal = document.getElementById('cookie-modal');
            if (cookieModal && cookieModal.classList.contains('active')) {
                return;
            }

            if (lightbox && lightbox.classList.contains('active')) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    closeLightbox();
                } else if (isLightboxCarouselActive && (e.key === 'ArrowLeft' || e.key === 'Left')) {
                    updateLightboxDisplay(currentLightboxIndex - 1);
                } else if (isLightboxCarouselActive && (e.key === 'ArrowRight' || e.key === 'Right')) {
                    updateLightboxDisplay(currentLightboxIndex + 1);
                } else {
                    trapFocusInContainer(e, lightbox);
                }
                return;
            }

            if (detailsModal && detailsModal.classList.contains('active')) {
                if (e.key === 'Escape') {
                    e.preventDefault();
                    closeDetailsModal();
                } else {
                    trapFocusInContainer(e, detailsModal);
                }
            }
        });
    };

    const initCarousels = () => {

        const setupMultiSlideCarousel = (containerId, prevBtnId, nextBtnId, intervalTime = 4000) => {
            const carouselContainer = document.getElementById(containerId);
            if (!carouselContainer) return;

            const carouselTrack = carouselContainer.querySelector('.carousel-track');
            const slides = Array.from(carouselContainer.querySelectorAll('.carousel-slide'));
            const prevBtn = document.getElementById(prevBtnId);
            const nextBtn = document.getElementById(nextBtnId);
            const indicators = Array.from(carouselContainer.querySelectorAll('.carousel-indicators .indicator'));

            if (!carouselTrack || slides.length === 0) return;

            slides.forEach((slide, i) => {
                const img = slide.querySelector('img');
                if (img) {
                    img.addEventListener('error', () => {
                        img.style.display = 'none';
                        const overlay = slide.querySelector('.carousel-overlay');
                        if (overlay) overlay.style.display = 'none';
                        
                        if (!slide.querySelector('.carousel-slide-placeholder')) {
                            const placeholder = document.createElement('div');
                            placeholder.className = 'carousel-slide-placeholder';
                            const isBarco = containerId.includes('barco');
                            const iconClass = isBarco ? 'fa-solid fa-ship' : 'fa-solid fa-house-chimney';
                            const label = isBarco ? `Foto ${i + 1} da Embarcação` : `Foto ${i + 1} do Rancho`;
                            placeholder.innerHTML = `
                                <i class="${iconClass}"></i>
                                <span>${label}</span>
                                <small>Em breve</small>
                            `;
                            slide.appendChild(placeholder);
                        }
                    });
                }
            });

            let currentIndex = 0;
            let autoPlayInterval;

            const getVisibleCount = () => {
                const width = window.innerWidth;
                if (width > 992) return 3;
                if (width > 600) return 2;
                return 1;
            };

            const updateCarousel = (index) => {
                const visibleCount = getVisibleCount();
                const maxIndex = Math.max(0, slides.length - visibleCount);
                if (index < 0) {
                    currentIndex = maxIndex;
                } else if (index > maxIndex) {
                    currentIndex = 0;
                } else {
                    currentIndex = index;
                }

                if (slides[currentIndex]) {
                    const offset = slides[currentIndex].offsetLeft;
                    carouselTrack.style.transform = `translateX(-${offset}px)`;
                }

                slides.forEach((slide, i) => {
                    slide.classList.toggle('active', i === currentIndex);
                });
                indicators.forEach((indicator, i) => {
                    const isActive = i === currentIndex;
                    indicator.classList.toggle('active', isActive);
                    indicator.setAttribute('aria-current', isActive ? 'true' : 'false');
                });
            };

            window.addEventListener('resize', debounce(() => {
                updateCarousel(currentIndex);
            }, 100));

            const nextSlide = () => updateCarousel(currentIndex + 1);
            const prevSlide = () => updateCarousel(currentIndex - 1);

            const startAutoPlay = () => {
                stopAutoPlay();
                if (isReducedMotion()) return;
                autoPlayInterval = setInterval(nextSlide, intervalTime);
            };
            const stopAutoPlay = () => clearInterval(autoPlayInterval);

            const handleNext = (e) => {
                if (e) {
                    e.preventDefault();
                    e.stopPropagation();
                }
                nextSlide();
                startAutoPlay();
            };

            const handlePrev = (e) => {
                if (e) {
                    e.preventDefault();
                    e.stopPropagation();
                }
                prevSlide();
                startAutoPlay();
            };

            if (nextBtn) {
                nextBtn.addEventListener('click', handleNext);
            }
            if (prevBtn) {
                prevBtn.addEventListener('click', handlePrev);
            }

            indicators.forEach((indicator, i) => {
                const handleIndicator = (e) => {
                    if (e) {
                        e.preventDefault();
                        e.stopPropagation();
                    }
                    updateCarousel(i);
                    startAutoPlay();
                };

                indicator.addEventListener('click', handleIndicator);
                if (indicator.tagName !== 'BUTTON') {
                    indicator.setAttribute('tabindex', '0');
                    indicator.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleIndicator(e);
                        }
                    });
                }
            });

            carouselContainer.addEventListener('mouseenter', stopAutoPlay);
            carouselContainer.addEventListener('mouseleave', startAutoPlay);
            carouselContainer.addEventListener('focusin', stopAutoPlay);
            carouselContainer.addEventListener('focusout', startAutoPlay);

            let startX = 0;
            let startY = 0;

            carouselContainer.addEventListener('touchstart', (e) => {
                if (e.target.closest('.carousel-btn') || e.target.closest('.indicator')) return;
                if (e.touches.length === 1) {
                    stopAutoPlay();
                    startX = e.touches[0].clientX;
                    startY = e.touches[0].clientY;
                    carouselContainer.dataset.moved = 'false';
                }
            }, { passive: true });

            carouselContainer.addEventListener('touchmove', (e) => {
                if (e.target.closest('.carousel-btn') || e.target.closest('.indicator')) return;
                if (e.touches.length === 1) {
                    const diffX = startX - e.touches[0].clientX;
                    const diffY = startY - e.touches[0].clientY;
                    if (Math.abs(diffX) > 8) {
                        carouselContainer.dataset.moved = 'true';
                    }
                }
            }, { passive: true });

            carouselContainer.addEventListener('touchend', (e) => {
                if (e.target.closest('.carousel-btn') || e.target.closest('.indicator')) return;
                if (e.changedTouches.length === 1) {
                    const diffX = startX - e.changedTouches[0].clientX;
                    const diffY = startY - e.changedTouches[0].clientY;

                    if (Math.abs(diffX) > 35 && Math.abs(diffX) > Math.abs(diffY)) {
                        if (diffX > 0) {
                            nextSlide();
                        } else {
                            prevSlide();
                        }
                    }
                }
                startAutoPlay();
                setTimeout(() => {
                    carouselContainer.dataset.moved = 'false';
                }, 150);
            }, { passive: true });

            startAutoPlay();
        };

        setupMultiSlideCarousel('rancho-carousel', 'carousel-prev', 'carousel-next', 4000);
        setupMultiSlideCarousel('barco-carousel', 'barco-carousel-prev', 'barco-carousel-next', 4500);

        const galleryTrack = document.querySelector('.gallery-track');
        const gallerySlides = Array.from(document.querySelectorAll('.gallery-slide'));
        const galleryPrevBtn = document.getElementById('gallery-prev');
        const galleryNextBtn = document.getElementById('gallery-next');

        if (galleryTrack && gallerySlides.length > 0) {
            let galleryIndex = 0;
            let galleryAutoPlayInterval;

            const getVisibleItemsCount = () => {
                const width = window.innerWidth;
                if (width > 992) return 3;
                if (width > 576) return 2;
                return 1;
            };

            const loadSlideImage = (slide) => {
                if (!slide) return;
                const img = slide.querySelector('.gallery-img');
                if (!img) return;

                if (img.hasAttribute('data-src')) {
                    const dataSrc = img.getAttribute('data-src');
                    img.removeAttribute('data-src');
                    img.src = dataSrc;
                    if (img.complete) {
                        img.classList.add('is-loaded');
                        slide.classList.add('is-loaded');
                    } else {
                        img.onload = () => {
                            img.classList.add('is-loaded');
                            slide.classList.add('is-loaded');
                        };
                    }
                } else if (img.src && !img.classList.contains('is-loaded')) {
                    if (img.complete) {
                        img.classList.add('is-loaded');
                        slide.classList.add('is-loaded');
                    } else {
                        img.onload = () => {
                            img.classList.add('is-loaded');
                            slide.classList.add('is-loaded');
                        };
                    }
                }
            };

            // Preload visible slides + buffer ahead
            const preloadBuffer = (index) => {
                const visible = getVisibleItemsCount();
                const bufferCount = visible + 4;
                for (let i = 0; i < bufferCount; i++) {
                    const targetIndex = (index + i) % gallerySlides.length;
                    loadSlideImage(gallerySlides[targetIndex]);
                }
            };

            // Preload remaining slides progressively during idle time
            const preloadRemainingIdle = () => {
                let currentIdx = 4;
                const idleTimer = setInterval(() => {
                    if (currentIdx >= gallerySlides.length) {
                        clearInterval(idleTimer);
                        return;
                    }
                    loadSlideImage(gallerySlides[currentIdx]);
                    currentIdx++;
                }, 150);
            };

            // Trigger idle preload when gallery comes near viewport
            const gallerySection = document.getElementById('galeria');
            if (gallerySection && 'IntersectionObserver' in window) {
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            preloadRemainingIdle();
                            observer.disconnect();
                        }
                    });
                }, { rootMargin: '300px' });
                observer.observe(gallerySection);
            } else {
                setTimeout(preloadRemainingIdle, 2500);
            }

            const updateGallery = (index) => {
                const maxIndex = gallerySlides.length - getVisibleItemsCount();
                if (index < 0) index = maxIndex;
                else if (index > maxIndex) index = 0;

                galleryIndex = index;
                preloadBuffer(galleryIndex);

                const slideWidth = gallerySlides[0].getBoundingClientRect().width;
                const gap = 20;
                const amountToMove = galleryIndex * (slideWidth + gap);
                galleryTrack.style.transform = `translateX(-${amountToMove}px)`;
            };

            const nextGallerySlide = () => updateGallery(galleryIndex + 1);
            const prevGallerySlide = () => updateGallery(galleryIndex - 1);

            const startGalleryAutoPlay = () => {
                stopGalleryAutoPlay();
                if (isReducedMotion()) return;
                galleryAutoPlayInterval = setInterval(nextGallerySlide, 4000);
            };
            const stopGalleryAutoPlay = () => clearInterval(galleryAutoPlayInterval);

            if (galleryNextBtn) galleryNextBtn.addEventListener('click', (e) => { e.stopPropagation(); nextGallerySlide(); startGalleryAutoPlay(); });
            if (galleryPrevBtn) galleryPrevBtn.addEventListener('click', (e) => { e.stopPropagation(); prevGallerySlide(); startGalleryAutoPlay(); });

            const galleryCarouselContainer = document.getElementById('gallery-carousel');
            if (galleryCarouselContainer) {
                galleryCarouselContainer.addEventListener('mouseenter', stopGalleryAutoPlay);
                galleryCarouselContainer.addEventListener('mouseleave', startGalleryAutoPlay);
                galleryCarouselContainer.addEventListener('focusin', stopGalleryAutoPlay);
                galleryCarouselContainer.addEventListener('focusout', startGalleryAutoPlay);

                let galleryStartX = 0;
                let galleryStartY = 0;

                galleryCarouselContainer.addEventListener('touchstart', (e) => {
                    if (e.touches.length === 1) {
                        stopGalleryAutoPlay();
                        galleryStartX = e.touches[0].clientX;
                        galleryStartY = e.touches[0].clientY;
                        galleryMoved = false;
                    }
                }, { passive: true });

                galleryCarouselContainer.addEventListener('touchmove', (e) => {
                    if (e.touches.length === 1) {
                        const diffX = galleryStartX - e.touches[0].clientX;
                        const diffY = galleryStartY - e.touches[0].clientY;
                        if (Math.abs(diffX) > 8) {
                            galleryMoved = true;
                        }
                    }
                }, { passive: true });

                galleryCarouselContainer.addEventListener('touchend', (e) => {
                    if (e.changedTouches.length === 1) {
                        const diffX = galleryStartX - e.changedTouches[0].clientX;
                        const diffY = galleryStartY - e.changedTouches[0].clientY;

                        if (Math.abs(diffX) > 35 && Math.abs(diffX) > Math.abs(diffY)) {
                            if (diffX > 0) {
                                nextGallerySlide();
                            } else {
                                prevGallerySlide();
                            }
                        }
                    }
                    startGalleryAutoPlay();
                    setTimeout(() => { galleryMoved = false; }, 150);
                }, { passive: true });
            }

            window.addEventListener('resize', debounce(() => {
                updateGallery(galleryIndex);
            }, 100));

            // Initial load of first visible buffer
            preloadBuffer(0);
            startGalleryAutoPlay();
            updateGallery(0);
        }
    };


    const initGSAPAnimations = () => {
        const reduced = isReducedMotion();
        const statNumbers = document.querySelectorAll('.sobre-stat-number');

        if (reduced || typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
            document.querySelectorAll('.sobre-anim-line, .sobre-anim-fade, .sobre-anim-card').forEach(el => {
                el.style.opacity = '1';
                el.style.transform = 'none';
            });
            statNumbers.forEach(el => {
                const target = parseInt(el.dataset.target, 10);
                if (!Number.isNaN(target)) {
                    el.textContent = target;
                }
            });
            return;
        }
        gsap.registerPlugin(ScrollTrigger);

        const sobreTitleLines = document.querySelectorAll('.sobre-anim-line');
        if (sobreTitleLines.length) {
            gsap.fromTo(sobreTitleLines, {
                opacity: 0,
                y: 40
            }, {
                opacity: 1,
                y: 0,
                duration: 1,
                stagger: 0.2,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: '.sobre-header',
                    start: "top 80%"
                }
            });
        }

        const sobreFades = document.querySelectorAll('.sobre-anim-fade');
        sobreFades.forEach(el => {
            gsap.fromTo(el, {
                opacity: 0,
                y: 24
            }, {
                opacity: 1,
                y: 0,
                duration: 1,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: el,
                    start: "top 85%"
                }
            });
        });

        const sobreCards = document.querySelectorAll('.sobre-anim-card');
        if (sobreCards.length) {
            gsap.fromTo(sobreCards, {
                opacity: 0,
                y: 45
            }, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                stagger: 0.15,
                ease: "power3.out",
                scrollTrigger: {
                    trigger: '.sobre-cards-grid',
                    start: "top 80%"
                }
            });
        }

        const counterObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const el = entry.target;
                    const target = parseInt(el.dataset.target, 10);
                    if (Number.isNaN(target)) {
                        counterObserver.unobserve(el);
                        return;
                    }
                    const duration = 2000;
                    const start = performance.now();
                    el.textContent = '0';

                    const animate = (now) => {
                        const elapsed = now - start;
                        const progress = Math.min(elapsed / duration, 1);

                        const eased = 1 - Math.pow(1 - progress, 3);
                        el.textContent = Math.floor(target * eased);
                        if (progress < 1) {
                            requestAnimationFrame(animate);
                        } else {
                            el.textContent = target;
                        }
                    };
                    requestAnimationFrame(animate);
                    counterObserver.unobserve(el);
                }
            });
        }, { threshold: 0.5 });

        statNumbers.forEach(num => counterObserver.observe(num));

        const magneticElements = document.querySelectorAll('[data-magnetic]');
        magneticElements.forEach(el => {
            el.addEventListener('mousemove', (e) => {
                const rect = el.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;

                gsap.to(el, {
                    x: x * 0.4,
                    y: y * 0.4,
                    duration: 0.5,
                    ease: "power2.out"
                });
            });

            el.addEventListener('mouseleave', () => {
                gsap.to(el, {
                    x: 0,
                    y: 0,
                    duration: 0.8,
                    ease: "elastic.out(1, 0.3)"
                });
            });
        });
    };

    const initGlobalParticles = () => {
        if (isReducedMotion()) return;
        const container = document.getElementById('global-particles');
        if (!container) return;

        const isMobile = window.innerWidth <= 768;
        const particleCount = isMobile ? 25 : 50;
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.className = 'global-particle';
            const size = Math.random() * 3.5 + 1.5;
            const left = Math.random() * 100;
            const delay = Math.random() * 12;
            const duration = Math.random() * 8 + 10;
            const opacity = Math.random() * 0.35 + 0.18;
            const drift = (Math.random() - 0.5) * 60;

            particle.style.cssText = `
                width: ${size}px;
                height: ${size}px;
                background: rgba(229, 193, 88, ${opacity + 0.15});
                left: ${left}%;
                bottom: -10px;
                --p-opacity: ${opacity};
                --p-drift: ${drift}px;
                animation: globalParticleRise ${duration}s linear ${delay}s infinite;
            `;
            container.appendChild(particle);
        }

        const checkScroll = () => {
            if (window.scrollY < window.innerHeight * 0.4) {
                container.style.opacity = '0';
            } else {
                container.style.opacity = '1';
            }
        };

        container.style.transition = 'opacity 0.6s ease';
        window.addEventListener('scroll', throttle(checkScroll, 100), { passive: true });
        checkScroll();
    };

    init();
    initGlobalParticles();
};

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', runEldoradoApp);
} else {
    runEldoradoApp();
}
