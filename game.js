class glexperience {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.sourceCodeElement = document.getElementById('sourceCodeOverlay');
        this.prayerElement = document.getElementById('prayer');
        this.introOverlay = document.getElementById('introOverlay');
        this.loadingProgress = document.getElementById('loadingProgress');
        this.loadingPercent = document.getElementById('loadingPercent');
        this.introHome = document.getElementById('introHome');
        
        this.introClickHandler = (e) => {
            if (e.target.closest && e.target.closest('#introSiteLink')) {
                return;
            }
            if (this.assetsReady && !this.isLoading && !this.introDismissed) {
                document.removeEventListener('click', this.introClickHandler);
                document.removeEventListener('touchstart', this.introClickHandler);
                if (this.introOverlay) {
                    this.introOverlay.removeEventListener('click', this.introClickHandler);
                    this.introOverlay.removeEventListener('touchstart', this.introClickHandler);
                }
                this.hideIntroAndStart();
            }
        };
        
        document.addEventListener('click', this.introClickHandler);
        document.addEventListener('touchstart', this.introClickHandler);
        if (this.introOverlay) {
            this.introOverlay.addEventListener('click', this.introClickHandler);
            this.introOverlay.addEventListener('touchstart', this.introClickHandler);
        }
        
        // Check time of day (6:00 - 00:00 = day, 00:00 - 6:00 = night)
        this.isDayTime = this.checkTimeOfDay();
        console.log(`Current time mode: ${this.isDayTime ? 'DAY (6:00-00:00)' : 'NIGHT (00:00-6:00)'}`);
        
        if (this.introHome) {
            this.animateIntroHome(this.introHome);
        }
        
        // Simple state: which video is currently showing
        this.currentVideo = this.isDayTime ? 'video1' : 'video42';
        
        // Track if subtitle has been shown (for night mode)
        this.subtitleShown = false;
        this.prayerShown = false;
        this.prayerFullyDisplayed = false;
        this.amenShown = false;
        this.restSubtitleShown = false;
        this.morningSubtitleShown = false;
        
        // Loading state
        this.isLoading = true;
        this.assetsReady = false;
        this.introDismissed = false;
        this.loadingCallsFinished = false;
        this.totalAssets = 0;
        this.loadedAssets = 0;
        
        // Onchain collect credits for looped scenes
        this.collectCredits = {
            video1: {
                title: 'nothing is wrong',
                owner: '0xB4B57125AF2aCf9Bf605A9D9C3D256537876f65A',
                url: 'https://verse.works/items/ethereum/0x245a3c9fb9270097afcca212f1dd6224843ff58e/16'
            },
            video3: {
                title: 'i am not here',
                owner: '0xEA94DACE59eDe50C55d53cC90c26d8ec4Ff0B685',
                url: 'https://verse.works/items/ethereum/0x245a3c9fb9270097afcca212f1dd6224843ff58e/18'
            },
            video5: {
                title: 'it takes a full circle to understand',
                owner: '0xEA94DACE59eDe50C55d53cC90c26d8ec4Ff0B685',
                url: 'https://verse.works/items/ethereum/0x245a3c9fb9270097afcca212f1dd6224843ff58e/12'
            },
            video7: {
                title: 'zero point',
                owner: '0xEA94DACE59eDe50C55d53cC90c26d8ec4Ff0B685',
                url: 'https://verse.works/items/ethereum/0x245a3c9fb9270097afcca212f1dd6224843ff58e/13'
            },
            video9: {
                title: 'notes from the deep archive',
                owner: '0xAc5914F52D77198d16B0Eaa6c976e48110ADce08',
                url: 'https://verse.works/items/ethereum/0x245a3c9fb9270097afcca212f1dd6224843ff58e/17'
            },
            video13: {
                title: 'untold stories',
                owner: '0xC364A1ec8697E87991b2f4903Ef398031D01a9B5',
                url: 'https://verse.works/items/ethereum/0x245a3c9fb9270097afcca212f1dd6224843ff58e/7'
            },
            video18: {
                title: 'hidden inside',
                owner: '0xDa28F46be82546ad5eA400b4c8f16cA4dD7269d2',
                url: 'https://verse.works/items/ethereum/0x245a3c9fb9270097afcca212f1dd6224843ff58e/19'
            },
            video20: {
                title: 'all day at work',
                owner: '0xEA94DACE59eDe50C55d53cC90c26d8ec4Ff0B685',
                url: 'https://verse.works/items/ethereum/0x245a3c9fb9270097afcca212f1dd6224843ff58e/15'
            },
            video22: {
                title: 'time to grab a book and head to the garden',
                owner: '0xEA94DACE59eDe50C55d53cC90c26d8ec4Ff0B685',
                url: 'https://verse.works/items/ethereum/0x245a3c9fb9270097afcca212f1dd6224843ff58e/11'
            },
            video29: {
                title: 'only here for a while',
                owner: '0xC364A1ec8697E87991b2f4903Ef398031D01a9B5',
                url: 'https://verse.works/items/ethereum/0x245a3c9fb9270097afcca212f1dd6224843ff58e/20'
            },
            video42: {
                title: 'voice in the void',
                owner: '0xEA94DACE59eDe50C55d53cC90c26d8ec4Ff0B685',
                url: 'https://verse.works/items/ethereum/0x245a3c9fb9270097afcca212f1dd6224843ff58e/14'
            }
        };
        
        // Assets storage
        this.assets = {};
        
        // Setup
        this.setupCanvas();
        this.setupClickHandler();
        this.loadAllAssets();
        
        // Start game loop immediately
        requestAnimationFrame(() => this.gameLoop());
    }
    
    checkTimeOfDay() {
        const now = new Date();
        const hours = now.getHours();
        
        // Day time: 6:00 (6) to 23:59 (23)
        // Night time: 0:00 (0) to 5:59 (5)
        return hours >= 6 && hours < 24;
    }
    
    setupCanvas() {
        const resizeCanvas = () => {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        };
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);
    }
    
    setupClickHandler() {
        // Canvas click handler for game
        this.canvas.addEventListener('click', (e) => {
            if (!this.assetsReady || this.isLoading || !this.introDismissed) return;
            
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            this.handleClick(x, y);
        });
        
        // Source code click handler
        if (this.sourceCodeElement) {
            this.sourceCodeElement.addEventListener('click', () => {
                if (this.currentVideo === 'sourceCode') {
                    this.resetToStart();
                }
            });
        }
    }
    
    async loadAllAssets() {
        console.log('Loading all assets...');
        
        const dayVideoList = [
            'video1', 'video2', 'video3', 'video4', 'video5', 'video6', 'video7', 'video8', 'video9', 'video10',
            'video11', 'video12', 'video13', 'video14', 'video15', 'video16', 'video17', 'video18', 'video19', 'video20',
            'video21', 'video22', 'video23', 'video24', 'video25', 'video26', 'video27', 'video28', 'video29', 'video30',
            'video31', 'video32', 'video33', 'video34', 'video35', 'video36', 'video37', 'video38', 'video39', 'video40',
            'video41'
        ];
        
        const nightVideoList = [
            'video42', 'video43', 'video44', 'video45'
        ];
        
        const videoList = this.isDayTime ? dayVideoList : [...nightVideoList];
        
        const dayImageList = [
            'image1', 'image2', 'image3', 'image4', 'image5', 'image6', 'image7', 'image8',
            'image9', 'image10', 'image11', 'image12', 'image13', 'image14', 'image15', 'image16', 'image17'
        ];
        
        const nightImageList = [
            'image18', 'image19'
        ];
        
        const imageList = this.isDayTime ? dayImageList : nightImageList;
        
        this.totalAssets = videoList.length + imageList.length + 1;
        this.loadedAssets = 0;
        this.updateLoadingProgress();
        
        const startVideo = this.isDayTime ? 'video1' : 'video42';
        const startBgImage = this.isDayTime ? 'image1' : 'image18';
        
        try {
            const [startVideoEl, startBgImageEl] = await Promise.all([
                this.loadVideo(`video/${startVideo}.mp4`),
                this.loadImage(`image/${startBgImage}.png`)
            ]);
            this.assets[startVideo] = startVideoEl;
            this.assets[startBgImage] = startBgImageEl;
            this.loadedAssets += 2;
            this.updateLoadingProgress();
            
            startVideoEl.loop = true;
            startVideoEl.play().catch(err => console.log(`${startVideo} autoplay waiting for interaction`));
            this.currentVideo = startVideo;
            
            for (const videoName of videoList) {
                if (videoName === startVideo) continue;
                const video = await this.loadVideo(`video/${videoName}.mp4`);
                this.assets[videoName] = video;
                this.loadedAssets++;
                this.updateLoadingProgress();
            }
            
            for (const imageName of imageList) {
                if (imageName === startBgImage) continue;
                const image = await this.loadImage(`image/${imageName}.png`);
                this.assets[imageName] = image;
                this.loadedAssets++;
                this.updateLoadingProgress();
            }
            
            const audioFile = this.isDayTime ? 'audio/audio1.mp3' : 'audio/audio2.mp3';
            const audioKey = this.isDayTime ? 'audio1' : 'audio2';
            
            try {
                this.assets[audioKey] = await this.loadAudio(audioFile);
                this.currentAudio = audioKey;
            } catch (e) {
                console.warn(`Audio ${audioFile} failed to load, continuing without sound`);
                this.assets[audioKey] = null;
                this.currentAudio = null;
            }
            this.loadedAssets++;
            this.updateLoadingProgress();
            
            console.log('All assets loaded! Click to start');
            this.loadingCallsFinished = true;
            this.updateLoadingProgress();
            this.isLoading = false;
            this.assetsReady = true;
            this.showClickToStart();
            
        } catch (error) {
            console.error('Failed to load assets:', error);
            this.loadingCallsFinished = true;
            this.isLoading = false;
            this.showClickToStart();
        }
    }
    
    updateLoadingProgress() {
        if (!this.loadingPercent) return;
        if (this.totalAssets === 0) return;
        let percent = Math.max(0, Math.min(100, Math.floor((this.loadedAssets / this.totalAssets) * 100)));
        if (!this.loadingCallsFinished) {
            percent = Math.min(percent, 88);
        }
        this.loadingPercent.textContent = `${percent}%`;
    }
    
    animateIntroHome(element) {
        if (!element) return;
        const targetText = this.isDayTime ? 'home_day' : 'home_night';
        const chars = '0123456789[]{}()+-/*=<>!?@#$%^&*';
        let step = 0;
        const tick = () => {
            const reveal = Math.min(step, targetText.length);
            let out = targetText.slice(0, reveal);
            for (let i = reveal; i < targetText.length; i++) {
                out += chars[Math.floor(Math.random() * chars.length)];
            }
            element.textContent = out;
            step++;
            if (step <= targetText.length) {
                setTimeout(tick, 90);
            } else {
                element.textContent = targetText;
            }
        };
        tick();
    }
    
    showClickToStart() {
        if (this.loadingProgress) {
            this.loadingProgress.innerHTML = '<span class="click-to-start">click anywhere to start</span>';
        }
        if (this.introOverlay) {
            this.introOverlay.classList.add('clickable');
        }
    }
    
    hideIntroAndStart() {
        if (this.introDismissed) return;
        
        if (this.introOverlay) {
            this.introOverlay.style.display = 'none';
        }
        this.introDismissed = true;
        
        const startVideo = this.isDayTime ? 'video1' : 'video42';
        const video = this.assets[startVideo];
        if (video && video.paused) {
            video.play().catch(err => console.log(`${startVideo} autoplay waiting for interaction`));
        }
        
        this.updateCollectCredit(startVideo);
        
        // Start music when intro (logo/titles) is dismissed
        if (this.currentAudio && this.assets[this.currentAudio] && this.assets[this.currentAudio].paused) {
            this.assets[this.currentAudio].play().catch(e => console.log('Audio play failed:', e));
        }
        
        // Night: first click shows subtitle and stays on video42.
        // Day: stay on video1 so the collect credit is visible until the next click.
        if (!this.isDayTime) {
            this.handleClick(this.canvas.width / 2, this.canvas.height / 2);
        }
    }
    
    loadVideo(src) {
        return new Promise((resolve, reject) => {
            const video = document.createElement('video');
            video.src = src;
            video.muted = true;
            video.preload = 'auto';
            
            video.addEventListener('canplaythrough', () => {
                console.log(`Loaded: ${src}`);
                resolve(video);
            }, { once: true });
            
            video.addEventListener('error', () => reject(new Error(`Failed: ${src}`)), { once: true });
            video.load();
        });
    }
    
    loadImage(src) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => {
                console.log(`Loaded: ${src}`);
                resolve(img);
            };
            img.onerror = () => reject(new Error(`Failed: ${src}`));
            img.src = src;
        });
    }
    
    loadAudio(src) {
        return new Promise((resolve, reject) => {
            const audio = new Audio(src);
            audio.loop = true;
            audio.volume = 0.7;
            audio.preload = 'auto';
            
            audio.addEventListener('canplaythrough', () => {
                console.log(`Loaded: ${src}`);
                resolve(audio);
            }, { once: true });
            
            audio.addEventListener('error', () => reject(new Error(`Failed: ${src}`)), { once: true });
            audio.load();
        });
    }
    
    gameLoop() {
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
    
    playVideo(videoName, loop = false) {
        console.log(`Playing: ${videoName}, loop: ${loop}`);
        
        // Special case for sourceCode screen
        if (videoName === 'sourceCode') {
            // Stop all videos
            Object.keys(this.assets).forEach(key => {
                if (key.startsWith('video') && this.assets[key]) {
                    this.assets[key].pause();
                }
            });
            this.currentVideo = 'sourceCode';
            return;
        }
        
        const video = this.assets[videoName];
        
        if (!video) {
            console.error(`Video ${videoName} not found!`);
            return;
        }
        
        // Prepare new video
        video.loop = loop;
        video.currentTime = 0;
        
        if (!loop) {
            // Set up transition to next video
            video.onended = () => {
                const nextVideo = this.getNextVideo(videoName);
                if (nextVideo) {
                    this.playVideo(nextVideo.name, nextVideo.loop);
                }
            };
        }
        
        // Start new video first
        video.play().catch(err => console.error('Play error:', err));
        
        // Then stop other videos
        Object.keys(this.assets).forEach(key => {
            if (key.startsWith('video') && this.assets[key] && key !== videoName) {
                this.assets[key].pause();
            }
        });
        
        this.currentVideo = videoName;
        
        // Start music on first click
        // Day: when transitioning from video1 to video2
        // Night: when transitioning from video42 to any next video
        const shouldStartMusic = (this.isDayTime && videoName === 'video2') || 
                                  (!this.isDayTime && videoName !== 'video42' && this.currentAudio);
        
        if (shouldStartMusic && this.assets[this.currentAudio] && this.assets[this.currentAudio].paused) {
            this.assets[this.currentAudio].play().catch(e => console.log('Audio play failed:', e));
        }
        
        this.updateCollectCredit(videoName);
    }
    
    getNextVideo(currentVideoName) {
        const transitions = {
            // Day time transitions
            'video2': { name: 'video3', loop: true },
            'video4': { name: 'video5', loop: true },
            'video6': { name: 'video7', loop: true },
            'video8': { name: 'video9', loop: true },
            'video10': { name: 'video11', loop: true },
            'video12': { name: 'video13', loop: true },
            'video14': { name: 'video1', loop: true },
            'video15': { name: 'video16', loop: true },
            'video17': { name: 'video18', loop: true },
            'video19': { name: 'video20', loop: true },
            'video21': { name: 'video22', loop: true },
            'video23': { name: 'video24', loop: true },
            'video25': { name: 'video26', loop: true },
            'video27': { name: 'sourceCode', loop: false },
            'video28': { name: 'video29', loop: true },
            'video30': { name: 'video3', loop: true },
            'video31': { name: 'video3', loop: true },
            'video32': { name: 'video33', loop: true },
            'video34': { name: 'video35', loop: true },
            'video36': { name: 'video3', loop: true },
            'video37': { name: 'video22', loop: true },
            'video38': { name: 'video3', loop: true },
            'video39': { name: 'video40', loop: true },
            'video41': { name: 'video20', loop: true },
            
            // Night time transitions
            'video43': { name: 'video44', loop: true },
            'video45': { name: 'video42', loop: true }
        };
        
        return transitions[currentVideoName] || null;
    }
    
    showSubtitle(text, duration = 0, typewriterSpeed = 50) {
        console.log('showSubtitle called with:', text);
        
        // Get element directly each time
        const subtitleElement = document.getElementById('subtitle');
        console.log('subtitleElement found:', subtitleElement);
        
        if (!subtitleElement) {
            console.error('Subtitle element not found in DOM!');
            console.log('Available elements:', document.body.children);
            return;
        }
        
        subtitleElement.textContent = '';
        subtitleElement.style.display = 'block';
        
        // Typewriter effect
        let charIndex = 0;
        const typeInterval = setInterval(() => {
            if (charIndex < text.length) {
                subtitleElement.textContent += text[charIndex];
                charIndex++;
            } else {
                clearInterval(typeInterval);
                
                // Auto-hide after duration (if duration > 0)
                if (duration > 0) {
                    setTimeout(() => {
                        this.hideSubtitle();
                    }, duration);
                }
            }
        }, typewriterSpeed);
    }
    
    hideSubtitle() {
        const subtitleElement = document.getElementById('subtitle');
        if (subtitleElement) {
            subtitleElement.style.display = 'none';
        }
    }
    
    shortWallet(address) {
        if (!address || address.length < 10) return address || '';
        return `${address.slice(0, 6)}...${address.slice(-4)}`;
    }
    
    updateCollectCredit(videoName) {
        const creditElement = document.getElementById('collectCredit');
        if (!creditElement) return;
        
        const credit = this.collectCredits[videoName];
        if (!credit) {
            creditElement.style.display = 'none';
            creditElement.innerHTML = '';
            return;
        }
        
        const ownerShort = this.shortWallet(credit.owner);
        creditElement.innerHTML = `<a href="${credit.url}" target="_blank" rel="noopener noreferrer">${credit.title} >> presented on verse, owned by ${ownerShort}</a>`;
        creditElement.style.display = 'block';
    }
    
    showPrayer() {
        console.log('showPrayer called');
        const prayerElement = document.getElementById('prayer');
        
        if (!prayerElement) {
            console.error('Prayer element not found in DOM!');
            return;
        }
        
        console.log('Prayer element found, displaying...');
        
        const prayerText = `Our Father, Who art in heaven, 
hallowed be Thy Name.
Thy kingdom come.
Thy will be done,
on earth as it is in heaven.
Give us this day our daily bread.
And forgive us our trespasses,
as we forgive those who trespass against us.
And lead us not into temptation,
but deliver us from evil.
For Thine is the kingdom,
and the power,
and the glory,
forever.`;
        
        // Show all text immediately with fade-in animation
        prayerElement.textContent = prayerText;
        prayerElement.style.display = 'block';
        prayerElement.classList.add('fade-in');
        
        console.log('Prayer text displayed with fade-in');
        
        // Add click handler to prayer element itself
        prayerElement.onclick = () => {
            if (this.prayerFullyDisplayed && !this.amenShown) {
                this.showAmen();
                this.amenShown = true;
            }
        };
        prayerElement.style.cursor = 'pointer';
        
        // Enable clicking after fade-in completes (2 seconds)
        setTimeout(() => {
            console.log('Prayer fully displayed');
            this.prayerFullyDisplayed = true;
        }, 2000);
    }
    
    hidePrayer() {
        const prayerElement = document.getElementById('prayer');
        if (prayerElement) {
            prayerElement.style.display = 'none';
            prayerElement.onclick = null;
        }
    }
    
    resetNightScenario() {
        console.log('Resetting night scenario...');
        // Reset all night scenario flags
        this.subtitleShown = false;
        this.prayerShown = false;
        this.prayerFullyDisplayed = false;
        this.amenShown = false;
        this.restSubtitleShown = false;
        this.morningSubtitleShown = false;
    }
    
    showAmen() {
        console.log('showAmen called');
        const prayerElement = document.getElementById('prayer');
        
        if (!prayerElement) {
            console.error('Prayer element not found in DOM!');
            return;
        }
        
        // Remove fade-in class to reset animation
        prayerElement.classList.remove('fade-in');
        
        // Force reflow to restart animation
        void prayerElement.offsetWidth;
        
        // Show Amen with fade-in
        prayerElement.textContent = 'Amen.';
        prayerElement.classList.add('fade-in');
        prayerElement.onclick = null;
        
        console.log('Amen displayed with fade-in');
    }
    
    handleClick(x, y) {
        const half = this.canvas.width / 2;
        
        console.log(`Click on ${this.currentVideo}`);
        
        // Night time scenario
        if (!this.isDayTime) {
            switch(this.currentVideo) {
                case 'video42':
                    // Show subtitle only once
                    if (!this.subtitleShown) {
                        this.showSubtitle('what a blessed night...');
                        this.subtitleShown = true;
                    } else {
                        // After subtitle shown, hide it and play transition video
                        this.hideSubtitle();
                        this.playVideo('video43', false);
                    }
                    // Start night music on first click
                    if (this.currentAudio && this.assets[this.currentAudio] && this.assets[this.currentAudio].paused) {
                        this.assets[this.currentAudio].play().catch(e => console.log('Audio play failed:', e));
                    }
                    break;
                    
                case 'video44':
                    // Show prayer only once
                    if (!this.prayerShown) {
                        this.showPrayer();
                        this.prayerShown = true;
                    } else if (this.prayerFullyDisplayed && !this.amenShown) {
                        // After prayer fully displayed, show Amen on any click
                        this.showAmen();
                        this.amenShown = true;
                    } else if (this.amenShown && !this.restSubtitleShown) {
                        // After Amen shown, hide prayer and show "it is time to rest"
                        this.hidePrayer();
                        this.showSubtitle('it is time to rest');
                        this.restSubtitleShown = true;
                    } else if (this.restSubtitleShown && !this.morningSubtitleShown) {
                        // Change subtitle to "return when morning comes"
                        this.showSubtitle('return when morning comes');
                        this.morningSubtitleShown = true;
                    } else if (this.morningSubtitleShown) {
                        // Hide subtitle and play transition back to start
                        this.hideSubtitle();
                        this.resetNightScenario();
                        this.playVideo('video45', false);
                    }
                    break;
            }
            return;
        }
        
        // Day time scenario
        switch(this.currentVideo) {
            case 'video1':
                this.playVideo('video2', false);
                break;
                
            case 'video3':
                if (x >= half) {
                    this.playVideo('video4', false);
                } else {
                    this.playVideo('video21', false);
                }
                break;
                
            case 'video5':
                this.playVideo('video6', false);
                break;
                
            case 'video7':
                this.playVideo('video8', false);
                break;
                
            case 'video9':
                if (x >= half) {
                    this.playVideo('video10', false);
                } else {
                    this.playVideo('video19', false);
                }
                break;
                
            case 'video11':
                if (x < half) {
                    this.playVideo('video12', false);
                } else {
                    this.playVideo('video39', false);
                }
                break;
                
            case 'video13':
                if (x >= half) {
                    this.playVideo('video14', false);
                } else {
                    this.playVideo('video15', false);
                }
                break;
                
            case 'video16':
                this.playVideo('video17', false);
                break;
                
            case 'video18':
                if (x < half) {
                    this.playVideo('video37', false);
                } else {
                    this.playVideo('video38', false);
                }
                break;
                
            case 'video20':
                this.playVideo('video31', false);
                break;
                
            case 'video22':
                if (x >= half) {
                    this.playVideo('video23', false);
                } else {
                    this.playVideo('video32', false);
                }
                break;
                
            case 'video24':
                if (x < half) {
                    this.playVideo('video25', false);
                } else {
                    this.playVideo('video28', false);
                }
                break;
                
            case 'video26':
                this.playVideo('video27', false);
                break;
                
            case 'video29':
                this.playVideo('video30', false);
                break;
                
            case 'video33':
                this.playVideo('video34', false);
                break;
                
            case 'video35':
                this.playVideo('video36', false);
                break;
                
            case 'video40':
                this.playVideo('video41', false);
                break;
        }
    }
    
    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (!this.currentVideo || this.currentVideo === 'sourceCode') {
            if (this.currentVideo === 'sourceCode') {
                this.drawSourceCode();
            }
            return;
        }
        
        // Get background image for current video
        const bgImage = this.getBackgroundImage(this.currentVideo);
        if (bgImage) {
            this.drawImage(bgImage);
        }
        
        // Draw current video
        const video = this.assets[this.currentVideo];
        if (video && video.readyState >= 2) {
            this.drawVideo(video);
        }
    }
    
    getBackgroundImage(videoName) {
        const backgrounds = {
            'video1': 'image1', 'video2': 'image1',
            'video3': 'image2', 'video4': 'image2', 'video21': 'image2',
            'video5': 'image3', 'video6': 'image3',
            'video7': 'image4', 'video8': 'image4',
            'video9': 'image5', 'video10': 'image5', 'video19': 'image5',
            'video11': 'image6', 'video12': 'image6',
            'video13': 'image7', 'video14': 'image7', 'video15': 'image7',
            'video16': 'image8', 'video17': 'image8',
            'video18': 'image9', 'video37': 'image9', 'video38': 'image9',
            'video20': 'image10', 'video31': 'image10',
            'video22': 'image11', 'video23': 'image11', 'video32': 'image11',
            'video24': 'image12', 'video25': 'image12', 'video28': 'image12',
            'video26': 'image13', 'video27': 'image13',
            'video29': 'image14', 'video30': 'image14',
            'video33': 'image15', 'video34': 'image15',
            'video35': 'image16', 'video36': 'image16',
            'video39': 'image6', 'video40': 'image17', 'video41': 'image17',
            'video42': 'image18', 'video43': 'image18',
            'video44': 'image19', 'video45': 'image19'
        };
        
        const imageName = backgrounds[videoName];
        return imageName ? this.assets[imageName] : null;
    }
    
    drawImage(img) {
        if (!img) return;
        
        const canvasAspect = this.canvas.width / this.canvas.height;
        const imgAspect = img.width / img.height;
        
        let drawWidth, drawHeight, offsetX, offsetY;
        
        if (canvasAspect > imgAspect) {
            drawWidth = this.canvas.width;
            drawHeight = this.canvas.width / imgAspect;
            offsetX = 0;
            offsetY = (this.canvas.height - drawHeight) / 2;
        } else {
            drawHeight = this.canvas.height;
            drawWidth = this.canvas.height * imgAspect;
            offsetX = (this.canvas.width - drawWidth) / 2;
            offsetY = 0;
        }
        
        this.ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    }
    
    drawVideo(video) {
        if (!video || video.readyState < 2) return;
        
        const canvasAspect = this.canvas.width / this.canvas.height;
        const videoAspect = video.videoWidth / video.videoHeight;
        
        let drawWidth, drawHeight, offsetX, offsetY;
        
        if (canvasAspect > videoAspect) {
            drawWidth = this.canvas.width;
            drawHeight = this.canvas.width / videoAspect;
            offsetX = 0;
            offsetY = (this.canvas.height - drawHeight) / 2;
        } else {
            drawHeight = this.canvas.height;
            drawWidth = this.canvas.height * videoAspect;
            offsetX = (this.canvas.width - drawWidth) / 2;
            offsetY = 0;
        }
        
        this.ctx.drawImage(video, offsetX, offsetY, drawWidth, drawHeight);
    }
    
    drawSourceCode() {
        if (!this.sourceCodeElement) return;
        
        if (this.sourceCodeElement.style.display !== 'block') {
            this.sourceCodeElement.style.display = 'block';
            
            // Expanded source code with ASCII art
            const sourceCodeLines = [
                '$ cat index.html',
                '================================================================================',
                '<!DOCTYPE html>',
                '<html lang="ru">',
                '<head>',
                '    <meta charset="UTF-8">',
                '    <meta name="viewport" content="width=device-width, initial-scale=1.0">',
                '    <title>genius_loci_home</title>',
                '    <style>',
                '        * { margin: 0; padding: 0; box-sizing: border-box; }',
                '        body { overflow: hidden; background: #000; font-family: Arial, sans-serif; }',
                '        #gameCanvas { display: block; cursor: pointer; }',
                '        #sourceCodeOverlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; }',
                '        #subtitle { position: fixed; bottom: 60px; left: 50%; transform: translateX(-50%); }',
                '        #prayer { position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%); }',
                '    </style>',
                '</head>',
                '<body>',
                '    <div id="sourceCodeOverlay"></div>',
                '    <canvas id="gameCanvas"></canvas>',
                '    <div id="subtitle"></div>',
                '    <div id="prayer"></div>',
                '    <script src="game.js"></script>',
                '</body>',
                '</html>',
                '',
                '================================================================================',
                '$ cat game.js',
                '================================================================================',
                'class glexperience {',
                '    constructor() {',
                '        this.canvas = document.getElementById(\'gameCanvas\');',
                '        this.ctx = this.canvas.getContext(\'2d\');',
                '        this.sourceCodeElement = document.getElementById(\'sourceCodeOverlay\');',
                '        this.prayerElement = document.getElementById(\'prayer\');',
                '        this.isDayTime = this.checkTimeOfDay();',
                '        this.currentVideo = \'video1\';',
                '        this.assets = {};',
                '        this.setupCanvas();',
                '        this.setupClickHandler();',
                '        this.loadAllAssets();',
                '        requestAnimationFrame(() => this.gameLoop());',
                '    }',
                '    ',
                '    checkTimeOfDay() {',
                '        const now = new Date();',
                '        const hours = now.getHours();',
                '        return hours >= 6 && hours < 24;',
                '    }',
                '    ',
                '    async loadAllAssets() {',
                '        const dayVideoList = [\'video1\', \'video2\', ... \'video41\'];',
                '        const nightVideoList = [\'video42\', \'video43\', \'video44\', \'video45\'];',
                '        const videoList = this.isDayTime ? dayVideoList : nightVideoList;',
                '        ',
                '        for (const videoName of videoList) {',
                '            const video = await this.loadVideo(`video/${videoName}.mp4`);',
                '            this.assets[videoName] = video;',
                '        }',
                '        ',
                '        const imageList = [\'image1\', \'image2\', ... \'image19\'];',
                '        for (const imageName of imageList) {',
                '            this.assets[imageName] = await this.loadImage(`image/${imageName}.png`);',
                '        }',
                '    }',
                '    ',
                '    playVideo(videoName, loop = false) {',
                '        this.currentVideo = videoName;',
                '        const video = this.assets[videoName];',
                '        video.loop = loop;',
                '        video.currentTime = 0;',
                '        video.play();',
                '    }',
                '    ',
                '    handleClick(x, y) {',
                '        const half = this.canvas.width / 2;',
                '        switch(this.currentVideo) {',
                '            case \'video1\': this.playVideo(\'video2\', false); break;',
                '            case \'video3\': x >= half ? this.playVideo(\'video4\', false)',
                '                                      : this.playVideo(\'video21\', false); break;',
                '            case \'video5\': this.playVideo(\'video6\', false); break;',
                '            case \'video7\': this.playVideo(\'video8\', false); break;',
                '            // ... 30+ more interactive navigation paths',
                '        }',
                '    }',
                '    ',
                '    draw() {',
                '        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);',
                '        const bgImage = this.getBackgroundImage(this.currentVideo);',
                '        if (bgImage) this.drawImage(bgImage);',
                '        const video = this.assets[this.currentVideo];',
                '        if (video && video.readyState >= 2) this.drawVideo(video);',
                '    }',
                '}',
                '',
                'new glexperience();',
                '',
                '================================================================================',
                '$ tree -L 2',
                '================================================================================',
                '.',
                '├── index.html',
                '├── game.js',
                '├── audio/',
                '│   ├── audio1.mp3',
                '│   └── audio2.mp3',
                '├── video/',
                '│   ├── video1.mp4 → video45.mp4',
                '│   └── [45 video files]',
                '└── image/',
                '    ├── image1.png → image19.png',
                '    └── [19 image files]',
                '',
                '================================================================================',
                '$ # you are at the boundary of stepping beyond the designed part of the location',
                '$ # ',
                ''
            ];
            
            const clickMessage = '<div class="click-message">$ # &gt;&gt; click anywhere to restart the experience &lt;&lt;</div>';
            
            // Initialize with empty content
            this.sourceCodeElement.innerHTML = '<pre class="code-display"></pre>' + clickMessage;
            const preElement = this.sourceCodeElement.querySelector('.code-display');
            
            // Typewriter effect: show lines one by one
            let lineIndex = 0;
            const lineDelay = 30; // 30ms per line for smooth scrolling
            
            const typeInterval = setInterval(() => {
                if (lineIndex < sourceCodeLines.length) {
                    if (lineIndex > 0) {
                        preElement.textContent += '\n';
                    }
                    preElement.textContent += sourceCodeLines[lineIndex];
                    lineIndex++;
                    
                    // Auto-scroll to bottom as content appears
                    this.sourceCodeElement.scrollTop = this.sourceCodeElement.scrollHeight;
                } else {
                    clearInterval(typeInterval);
                    console.log('Source code fully displayed');
                }
            }, lineDelay);
        }
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
    
    resetToStart() {
        console.log('Resetting to start...');
        
        if (this.sourceCodeElement) {
            this.sourceCodeElement.style.display = 'none';
            this.sourceCodeElement.innerHTML = '';
        }
        
        // Stop all videos
        Object.keys(this.assets).forEach(key => {
            if (key.startsWith('video') && this.assets[key]) {
                this.assets[key].pause();
                this.assets[key].currentTime = 0;
            }
        });
        
        // Return to start video based on time of day
        const startVideo = this.isDayTime ? 'video1' : 'video42';
        this.playVideo(startVideo, true);
    }
}

// Start the game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new glexperience();
});
