(function () {
              var ua = navigator.userAgent || '';
              var isiOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
              try {
                var cap = window.Capacitor;
                if (cap && typeof cap.getPlatform === 'function' && cap.getPlatform() === 'ios') isiOS = true;
              } catch (e) {}
              if (!isiOS) {
                var card = document.getElementById('kit-siri-card');
                if (card) card.remove();
              }
            })();