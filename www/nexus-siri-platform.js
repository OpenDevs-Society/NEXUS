(function () {
      var ua = navigator.userAgent || '';
      var isApple = /iPhone|iPad|iPod|Macintosh/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
      try {
        var cap = window.Capacitor;
        if (cap && typeof cap.getPlatform === 'function' && cap.getPlatform() === 'ios') isApple = true;
      } catch (e) {}
      if (!isApple) location.replace('nexus-smart.html');
    })();
