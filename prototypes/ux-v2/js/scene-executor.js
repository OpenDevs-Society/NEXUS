/**
 * NEXUS Scene Executor
 * Executes scene actions with proper sequencing and error handling
 *
 * Features:
 * - Sequential or parallel execution
 * - Delay between actions
 * - Error recovery
 * - Execution history
 * - Dry-run mode for testing
 *
 * @version 2.1.0
 */

class SceneExecutor {
  constructor() {
    this.executionHistory = [];
    this.isExecuting = false;
    this.currentExecution = null;
  }

  /**
   * Execute a scene by ID
   */
  async executeScene(sceneId, options = {}) {
    const {
      dryRun = false,
      sequential = true,
      delay = 300, // ms between actions
      onProgress = null
    } = options;

    // Check if already executing
    if (this.isExecuting) {
      if (window.nexusToast) {
        window.nexusToast.show('Bir sahne zaten çalıştırılıyor', 'warning');
      }
      return { success: false, error: 'Already executing' };
    }

    // Get scene
    const scene = window.nexusSceneManager?.getScene(sceneId);
    if (!scene) {
      console.error('[SceneExecutor] Scene not found:', sceneId);
      if (window.nexusToast) {
        window.nexusToast.show('Sahne bulunamadı', 'error');
      }
      return { success: false, error: 'Scene not found' };
    }

    // Start execution
    this.isExecuting = true;
    this.currentExecution = {
      sceneId,
      sceneName: scene.name,
      startTime: Date.now(),
      dryRun,
      results: []
    };

    if (!dryRun && window.nexusToast) {
      window.nexusToast.show(`${scene.icon} "${scene.name}" çalıştırılıyor...`, 'info');
    }

    try {
      let successCount = 0;
      let failureCount = 0;

      if (sequential) {
        // Execute actions one by one
        for (let i = 0; i < scene.actions.length; i++) {
          const action = scene.actions[i];

          if (onProgress) {
            onProgress({
              current: i + 1,
              total: scene.actions.length,
              action
            });
          }

          const result = await this.executeAction(action, dryRun);
          this.currentExecution.results.push(result);

          if (result.success) {
            successCount++;
          } else {
            failureCount++;
          }

          // Delay between actions
          if (i < scene.actions.length - 1 && !dryRun) {
            await this.sleep(delay);
          }
        }
      } else {
        // Execute all actions in parallel
        const promises = scene.actions.map(action =>
          this.executeAction(action, dryRun)
        );

        const results = await Promise.allSettled(promises);

        results.forEach((result, index) => {
          const actionResult = result.status === 'fulfilled'
            ? result.value
            : { success: false, error: result.reason, action: scene.actions[index] };

          this.currentExecution.results.push(actionResult);

          if (actionResult.success) {
            successCount++;
          } else {
            failureCount++;
          }
        });
      }

      // Finish execution
      this.currentExecution.endTime = Date.now();
      this.currentExecution.duration = this.currentExecution.endTime - this.currentExecution.startTime;
      this.currentExecution.successCount = successCount;
      this.currentExecution.failureCount = failureCount;

      // Add to history
      this.executionHistory.unshift({...this.currentExecution});
      if (this.executionHistory.length > 50) {
        this.executionHistory.pop();
      }

      // Show result toast
      if (!dryRun && window.nexusToast) {
        if (failureCount === 0) {
          window.nexusToast.show(
            `${scene.icon} "${scene.name}" başarıyla tamamlandı (${successCount} aksiyon)`,
            'success'
          );
        } else if (successCount > 0) {
          window.nexusToast.show(
            `${scene.icon} "${scene.name}" kısmen tamamlandı (${successCount}/${scene.actions.length})`,
            'warning'
          );
        } else {
          window.nexusToast.show(
            `${scene.icon} "${scene.name}" başarısız oldu`,
            'error'
          );
        }
      }

      // Dispatch event
      window.dispatchEvent(new CustomEvent('nexus:scene-executed', {
        detail: { execution: this.currentExecution }
      }));

      const finalResult = {
        success: failureCount === 0,
        execution: {...this.currentExecution}
      };

      this.currentExecution = null;
      this.isExecuting = false;

      return finalResult;

    } catch (error) {
      console.error('[SceneExecutor] Execution error:', error);

      this.currentExecution.error = error.message;
      this.currentExecution.endTime = Date.now();
      this.executionHistory.unshift({...this.currentExecution});

      this.currentExecution = null;
      this.isExecuting = false;

      if (!dryRun && window.nexusToast) {
        window.nexusToast.show('Sahne çalıştırılamadı', 'error');
      }

      return { success: false, error: error.message };
    }
  }

  /**
   * Execute a single action
   */
  async executeAction(action, dryRun = false) {
    const result = {
      action,
      success: false,
      timestamp: Date.now()
    };

    try {
      if (dryRun) {
        // Simulate execution
        await this.sleep(50);
        result.success = true;
        result.simulated = true;
        return result;
      }

      // Check if device control is available
      if (!window.sendDeviceCommand && !window.deviceController) {
        throw new Error('Device control system not available');
      }

      // Execute command
      const { deviceId, command, params } = action;

      // Try sendDeviceCommand first (from device-controls.js)
      if (window.sendDeviceCommand) {
        const response = await window.sendDeviceCommand(deviceId, command, params);
        result.success = response && response.success !== false;
        result.response = response;
      }
      // Fallback to deviceController
      else if (window.deviceController && window.deviceController.sendCommand) {
        const response = await window.deviceController.sendCommand(deviceId, command, params);
        result.success = response && response.success !== false;
        result.response = response;
      }

      return result;

    } catch (error) {
      console.error('[SceneExecutor] Action error:', error);
      result.success = false;
      result.error = error.message;
      return result;
    }
  }

  /**
   * Stop current execution
   */
  stopExecution() {
    if (!this.isExecuting) {
      return false;
    }

    this.isExecuting = false;

    if (this.currentExecution) {
      this.currentExecution.stopped = true;
      this.currentExecution.endTime = Date.now();
    }

    if (window.nexusToast) {
      window.nexusToast.show('Sahne çalıştırma durduruldu', 'info');
    }

    return true;
  }

  /**
   * Get execution history
   */
  getHistory(limit = 10) {
    return this.executionHistory.slice(0, limit);
  }

  /**
   * Clear execution history
   */
  clearHistory() {
    this.executionHistory = [];
    if (window.nexusToast) {
      window.nexusToast.show('Sahne geçmişi temizlendi', 'info');
    }
  }

  /**
   * Get execution statistics
   */
  getStats() {
    if (this.executionHistory.length === 0) {
      return {
        totalExecutions: 0,
        successRate: 0,
        avgDuration: 0,
        mostExecuted: null
      };
    }

    const totalExecutions = this.executionHistory.length;
    const successfulExecutions = this.executionHistory.filter(
      e => e.failureCount === 0
    ).length;

    const totalDuration = this.executionHistory.reduce(
      (sum, e) => sum + (e.duration || 0), 0
    );

    // Find most executed scene
    const sceneCounts = {};
    this.executionHistory.forEach(e => {
      sceneCounts[e.sceneId] = (sceneCounts[e.sceneId] || 0) + 1;
    });

    const mostExecutedId = Object.keys(sceneCounts).reduce((a, b) =>
      sceneCounts[a] > sceneCounts[b] ? a : b
    , null);

    const mostExecutedScene = mostExecutedId
      ? window.nexusSceneManager?.getScene(mostExecutedId)
      : null;

    return {
      totalExecutions,
      successRate: ((successfulExecutions / totalExecutions) * 100).toFixed(1),
      avgDuration: Math.round(totalDuration / totalExecutions),
      mostExecuted: mostExecutedScene ? {
        id: mostExecutedScene.id,
        name: mostExecutedScene.name,
        icon: mostExecutedScene.icon,
        count: sceneCounts[mostExecutedId]
      } : null
    };
  }

  /**
   * Sleep helper
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Global instance
window.nexusSceneExecutor = new SceneExecutor();

console.log('[SceneExecutor] Initialized');
