// Eğer nexusGetItem/nexusSetItem tanımlı değilse, localStorage kullan
    if (typeof nexusGetItem !== 'function') {
      window.nexusGetItem = function(key) {
        return localStorage.getItem(key);
      };
    }
    if (typeof nexusSetItem !== 'function') {
      window.nexusSetItem = function(key, value) {
        localStorage.setItem(key, value);
      };
    }
