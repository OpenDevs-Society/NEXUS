/**
 * NEXUS Scene Management System
 * Manages scenes (collections of device states) for quick activation
 *
 * Features:
 * - Create/edit/delete scenes
 * - Multiple device actions per scene
 * - Icon and color customization
 * - Quick execution with keyboard shortcuts
 * - LocalStorage persistence
 * - Import/export scenes
 *
 * @version 2.1.0
 */

class SceneManager {
  constructor() {
    this.scenes = [];
    this.storageKey = 'nexus_scenes';
    this.load();
  }

  /**
   * Load scenes from localStorage
   */
  load() {
    try {
      const data = localStorage.getItem(this.storageKey);
      this.scenes = data ? JSON.parse(data) : this.getDefaultScenes();
      this.save(); // Ensure defaults are saved
    } catch (error) {
      console.error('[SceneManager] Load error:', error);
      this.scenes = this.getDefaultScenes();
    }
  }

  /**
   * Save scenes to localStorage
   */
  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.scenes));
      window.dispatchEvent(new CustomEvent('nexus:scenes-updated', {
        detail: { scenes: this.scenes }
      }));
    } catch (error) {
      console.error('[SceneManager] Save error:', error);
    }
  }

  /**
   * Get default scenes
   */
  getDefaultScenes() {
    return [
      {
        id: 'morning',
        name: 'Günaydın',
        icon: '☀️',
        color: '#FF9800',
        description: 'Sabah rutini',
        actions: [
          { deviceId: 'living-room-light', command: 'turnOn', params: { brightness: 80 } },
          { deviceId: 'kitchen-light', command: 'turnOn', params: { brightness: 100 } },
          { deviceId: 'bedroom-curtain', command: 'open', params: {} },
          { deviceId: 'coffee-maker', command: 'turnOn', params: {} }
        ],
        createdAt: Date.now(),
        favorite: true
      },
      {
        id: 'movie',
        name: 'Film Modu',
        icon: '🎬',
        color: '#9C27B0',
        description: 'Sinema atmosferi',
        actions: [
          { deviceId: 'living-room-light', command: 'turnOn', params: { brightness: 10, color: '#1a0033' } },
          { deviceId: 'tv-led-strip', command: 'turnOn', params: { brightness: 30, color: '#6a0dad' } },
          { deviceId: 'living-room-curtain', command: 'close', params: {} },
          { deviceId: 'tv', command: 'turnOn', params: {} }
        ],
        createdAt: Date.now(),
        favorite: true
      },
      {
        id: 'sleep',
        name: 'Uyku Zamanı',
        icon: '🌙',
        color: '#3F51B5',
        description: 'Tüm ışıkları kapat',
        actions: [
          { deviceId: 'all-lights', command: 'turnOff', params: {} },
          { deviceId: 'bedroom-light', command: 'turnOn', params: { brightness: 5, color: '#ff6b35' } },
          { deviceId: 'ac', command: 'setTemperature', params: { temperature: 22, mode: 'cool' } },
          { deviceId: 'white-noise', command: 'turnOn', params: {} }
        ],
        createdAt: Date.now(),
        favorite: true
      },
      {
        id: 'away',
        name: 'Ev Boş',
        icon: '🏠',
        color: '#607D8B',
        description: 'Güvenlik modu',
        actions: [
          { deviceId: 'all-lights', command: 'turnOff', params: {} },
          { deviceId: 'ac', command: 'turnOff', params: {} },
          { deviceId: 'security-camera', command: 'turnOn', params: { mode: 'motion-detect' } },
          { deviceId: 'door-lock', command: 'lock', params: {} }
        ],
        createdAt: Date.now(),
        favorite: false
      },
      {
        id: 'party',
        name: 'Parti Modu',
        icon: '🎉',
        color: '#E91E63',
        description: 'Renkli atmosfer',
        actions: [
          { deviceId: 'living-room-light', command: 'turnOn', params: { brightness: 100, effect: 'colorloop' } },
          { deviceId: 'led-strip', command: 'turnOn', params: { brightness: 100, effect: 'disco' } },
          { deviceId: 'speaker', command: 'turnOn', params: { volume: 70 } }
        ],
        createdAt: Date.now(),
        favorite: false
      },
      {
        id: 'reading',
        name: 'Okuma Saati',
        icon: '📚',
        color: '#795548',
        description: 'Rahat okuma ışığı',
        actions: [
          { deviceId: 'living-room-light', command: 'turnOn', params: { brightness: 60, temperature: 4000 } },
          { deviceId: 'reading-lamp', command: 'turnOn', params: { brightness: 80 } },
          { deviceId: 'tv', command: 'turnOff', params: {} }
        ],
        createdAt: Date.now(),
        favorite: false
      }
    ];
  }

  /**
   * Create a new scene
   */
  createScene(sceneData) {
    const scene = {
      id: `scene_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: sceneData.name || 'Yeni Sahne',
      icon: sceneData.icon || '⭐',
      color: sceneData.color || '#2196F3',
      description: sceneData.description || '',
      actions: sceneData.actions || [],
      createdAt: Date.now(),
      favorite: sceneData.favorite || false
    };

    this.scenes.push(scene);
    this.save();

    if (window.nexusToast) {
      window.nexusToast.show(`Sahne "${scene.name}" oluşturuldu`, 'success');
    }

    return scene;
  }

  /**
   * Update an existing scene
   */
  updateScene(sceneId, updates) {
    const index = this.scenes.findIndex(s => s.id === sceneId);
    if (index === -1) {
      console.error('[SceneManager] Scene not found:', sceneId);
      return null;
    }

    this.scenes[index] = {
      ...this.scenes[index],
      ...updates,
      id: sceneId, // Preserve ID
      updatedAt: Date.now()
    };

    this.save();

    if (window.nexusToast) {
      window.nexusToast.show(`Sahne "${this.scenes[index].name}" güncellendi`, 'success');
    }

    return this.scenes[index];
  }

  /**
   * Delete a scene
   */
  deleteScene(sceneId) {
    const index = this.scenes.findIndex(s => s.id === sceneId);
    if (index === -1) {
      console.error('[SceneManager] Scene not found:', sceneId);
      return false;
    }

    const sceneName = this.scenes[index].name;
    this.scenes.splice(index, 1);
    this.save();

    if (window.nexusToast) {
      window.nexusToast.show(`Sahne "${sceneName}" silindi`, 'info');
    }

    return true;
  }

  /**
   * Get a scene by ID
   */
  getScene(sceneId) {
    return this.scenes.find(s => s.id === sceneId) || null;
  }

  /**
   * Get all scenes
   */
  getAllScenes() {
    return [...this.scenes];
  }

  /**
   * Get favorite scenes
   */
  getFavoriteScenes() {
    return this.scenes.filter(s => s.favorite);
  }

  /**
   * Toggle scene favorite status
   */
  toggleFavorite(sceneId) {
    const scene = this.getScene(sceneId);
    if (!scene) return false;

    return this.updateScene(sceneId, { favorite: !scene.favorite });
  }

  /**
   * Duplicate a scene
   */
  duplicateScene(sceneId) {
    const scene = this.getScene(sceneId);
    if (!scene) return null;

    const duplicate = {
      ...scene,
      id: `scene_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: `${scene.name} (Kopya)`,
      createdAt: Date.now(),
      favorite: false
    };

    this.scenes.push(duplicate);
    this.save();

    if (window.nexusToast) {
      window.nexusToast.show(`Sahne "${duplicate.name}" kopyalandı`, 'success');
    }

    return duplicate;
  }

  /**
   * Export scenes to JSON
   */
  exportScenes() {
    const data = {
      version: '2.1.0',
      exportedAt: Date.now(),
      scenes: this.scenes
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nexus-scenes-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);

    if (window.nexusToast) {
      window.nexusToast.show('Sahneler dışa aktarıldı', 'success');
    }
  }

  /**
   * Import scenes from JSON
   */
  async importScenes(file) {
    try {
      const text = await file.text();
      const data = JSON.parse(text);

      if (!data.scenes || !Array.isArray(data.scenes)) {
        throw new Error('Invalid scene file format');
      }

      // Add imported scenes with new IDs to avoid conflicts
      data.scenes.forEach(scene => {
        this.createScene({
          ...scene,
          name: `${scene.name} (İçe Aktarılan)`
        });
      });

      if (window.nexusToast) {
        window.nexusToast.show(`${data.scenes.length} sahne içe aktarıldı`, 'success');
      }

      return true;
    } catch (error) {
      console.error('[SceneManager] Import error:', error);
      if (window.nexusToast) {
        window.nexusToast.show('Sahneler içe aktarılamadı', 'error');
      }
      return false;
    }
  }

  /**
   * Search scenes
   */
  searchScenes(query) {
    const lowerQuery = query.toLowerCase();
    return this.scenes.filter(scene =>
      scene.name.toLowerCase().includes(lowerQuery) ||
      scene.description.toLowerCase().includes(lowerQuery)
    );
  }

  /**
   * Get scene statistics
   */
  getStats() {
    return {
      total: this.scenes.length,
      favorites: this.scenes.filter(s => s.favorite).length,
      totalActions: this.scenes.reduce((sum, s) => sum + s.actions.length, 0),
      avgActionsPerScene: this.scenes.length > 0
        ? (this.scenes.reduce((sum, s) => sum + s.actions.length, 0) / this.scenes.length).toFixed(1)
        : 0
    };
  }
}

// Global instance
window.nexusSceneManager = new SceneManager();

console.log('[SceneManager] Initialized with', window.nexusSceneManager.scenes.length, 'scenes');
