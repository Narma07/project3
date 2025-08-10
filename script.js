class MusicPlayer {
    constructor() {
        this.audio = new Audio();
        this.currentSongIndex = 0;
        this.isPlaying = false;
        this.isShuffled = false;
        this.originalPlaylist = [];
        
        // Sample playlist data
        this.playlist = [
            {
                title: "Sample Song 1",
                artist: "Artist 1",
                src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
                albumArt: "https://via.placeholder.com/300x300/4a90e2/ffffff?text=Song+1"
            },
            {
                title: "Sample Song 2", 
                artist: "Artist 2",
                src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
                albumArt: "https://via.placeholder.com/300x300/764ba2/ffffff?text=Song+2"
            },
            {
                title: "Sample Song 3",
                artist: "Artist 3", 
                src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
                albumArt: "https://via.placeholder.com/300x300/667eea/ffffff?text=Song+3"
            }
        ];
        
        this.originalPlaylist = [...this.playlist];
        this.initializePlayer();
        this.setupEventListeners();
        this.loadSong(0);
        this.renderPlaylist();
    }
    
    initializePlayer() {
        // Get DOM elements
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.progressBar = document.getElementById('progress');
        this.progressContainer = document.querySelector('.progress-bar');
        this.currentTimeEl = document.getElementById('currentTime');
        this.durationEl = document.getElementById('duration');
        this.songTitleEl = document.getElementById('songTitle');
        this.artistNameEl = document.getElementById('artistName');
        this.albumArtEl = document.getElementById('albumArt');
        this.playlistEl = document.getElementById('playlist');
        this.autoplayCheckbox = document.getElementById('autoplayCheckbox');
        this.shuffleCheckbox = document.getElementById('shuffleCheckbox');
        
        // Set initial volume
        this.audio.volume = this.volumeSlider.value / 100;
    }
    
    setupEventListeners() {
        // Play/Pause button
        this.playBtn.addEventListener('click', () => this.togglePlay());
        
        // Previous/Next buttons
        this.prevBtn.addEventListener('click', () => this.previousSong());
        this.nextBtn.addEventListener('click', () => this.nextSong());
        
        // Volume control
        this.volumeSlider.addEventListener('input', (e) => {
            this.audio.volume = e.target.value / 100;
        });
        
        // Progress bar
        this.progressContainer.addEventListener('click', (e) => {
            const progressWidth = this.progressContainer.clientWidth;
            const clickX = e.offsetX;
            const duration = this.audio.duration;
            this.audio.currentTime = (clickX / progressWidth) * duration;
        });
        
        // Audio events
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.handleSongEnd());
        this.audio.addEventListener('loadedmetadata', () => this.updateDuration());
        
        // Settings
        this.autoplayCheckbox.addEventListener('change', (e) => {
            this.audio.autoplay = e.target.checked;
        });
        
        this.shuffleCheckbox.addEventListener('change', (e) => {
            this.isShuffled = e.target.checked;
            if (this.isShuffled) {
                this.shufflePlaylist();
            } else {
                this.restoreOriginalPlaylist();
            }
        });
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            switch(e.code) {
                case 'Space':
                    e.preventDefault();
                    this.togglePlay();
                    break;
                case 'ArrowLeft':
                    this.previousSong();
                    break;
                case 'ArrowRight':
                    this.nextSong();
                    break;
                case 'ArrowUp':
                    this.volumeSlider.value = Math.min(100, parseInt(this.volumeSlider.value) + 10);
                    this.audio.volume = this.volumeSlider.value / 100;
                    break;
                case 'ArrowDown':
                    this.volumeSlider.value = Math.max(0, parseInt(this.volumeSlider.value) - 10);
                    this.audio.volume = this.volumeSlider.value / 100;
                    break;
            }
        });
    }
    
    loadSong(index) {
        if (index < 0 || index >= this.playlist.length) return;
        
        this.currentSongIndex = index;
        const song = this.playlist[index];
        
        this.audio.src = song.src;
        this.songTitleEl.textContent = song.title;
        this.artistNameEl.textContent = song.artist;
        this.albumArtEl.src = song.albumArt;
        
        this.updatePlaylistUI();
        
        if (this.autoplayCheckbox.checked) {
            this.play();
        }
    }
    
    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
    
    play() {
        this.isPlaying = true;
        this.playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        this.audio.play();
    }
    
    pause() {
        this.isPlaying = false;
        this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
        this.audio.pause();
    }
    
    previousSong() {
        let newIndex = this.currentSongIndex - 1;
        if (newIndex < 0) {
            newIndex = this.playlist.length - 1;
        }
        this.loadSong(newIndex);
    }
    
    nextSong() {
        let newIndex = this.currentSongIndex + 1;
        if (newIndex >= this.playlist.length) {
            newIndex = 0;
        }
        this.loadSong(newIndex);
    }
    
    updateProgress() {
        const { currentTime, duration } = this.audio;
        const progressPercent = (currentTime / duration) * 100;
        this.progressBar.style.width = `${progressPercent}%`;
        this.currentTimeEl.textContent = this.formatTime(currentTime);
    }
    
    updateDuration() {
        this.durationEl.textContent = this.formatTime(this.audio.duration);
    }
    
    formatTime(seconds) {
        if (isNaN(seconds)) return '0:00';
        
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = Math.floor(seconds % 60);
        return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
    }
    
    handleSongEnd() {
        if (this.autoplayCheckbox.checked) {
            this.nextSong();
        } else {
            this.pause();
        }
    }
    
    shufflePlaylist() {
        this.playlist = [...this.originalPlaylist];
        for (let i = this.playlist.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.playlist[i], this.playlist[j]] = [this.playlist[j], this.playlist[i]];
        }
        this.renderPlaylist();
    }
    
    restoreOriginalPlaylist() {
        this.playlist = [...this.originalPlaylist];
        this.renderPlaylist();
    }
    
    renderPlaylist() {
        this.playlistEl.innerHTML = '';
        
        this.playlist.forEach((song, index) => {
            const playlistItem = document.createElement('div');
            playlistItem.className = 'playlist-item';
            if (index === this.currentSongIndex) {
                playlistItem.classList.add('active');
            }
            
            playlistItem.innerHTML = `
                <h4>${song.title}</h4>
                <p>${song.artist}</p>
            `;
            
            playlistItem.addEventListener('click', () => {
                this.loadSong(index);
                if (this.isPlaying) {
                    this.play();
                }
            });
            
            this.playlistEl.appendChild(playlistItem);
        });
    }
    
    updatePlaylistUI() {
        const playlistItems = this.playlistEl.querySelectorAll('.playlist-item');
        playlistItems.forEach((item, index) => {
            item.classList.remove('active');
            if (index === this.currentSongIndex) {
                item.classList.add('active');
            }
        });
    }
    
    // Method to add new songs to playlist
    addSong(song) {
        this.originalPlaylist.push(song);
        if (!this.isShuffled) {
            this.playlist.push(song);
        }
        this.renderPlaylist();
    }
    
    // Method to remove song from playlist
    removeSong(index) {
        if (index >= 0 && index < this.originalPlaylist.length) {
            this.originalPlaylist.splice(index, 1);
            if (!this.isShuffled) {
                this.playlist.splice(index, 1);
            }
            this.renderPlaylist();
            
            if (this.currentSongIndex >= this.playlist.length) {
                this.currentSongIndex = 0;
            }
            if (this.playlist.length > 0) {
                this.loadSong(this.currentSongIndex);
            }
        }
    }
}

// Initialize the music player when the page loads
document.addEventListener('DOMContentLoaded', () => {
    const player = new MusicPlayer();
    
    // Add some additional sample songs
    setTimeout(() => {
        player.addSong({
            title: "Sample Song 4",
            artist: "Artist 4",
            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3",
            albumArt: "https://via.placeholder.com/300x300/4a90e2/ffffff?text=Song+4"
        });
        
        player.addSong({
            title: "Sample Song 5",
            artist: "Artist 5", 
            src: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3",
            albumArt: "https://via.placeholder.com/300x300/764ba2/ffffff?text=Song+5"
        });
    }, 2000);
}); 