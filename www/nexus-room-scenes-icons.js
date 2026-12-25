if (typeof lucide !== 'undefined') lucide.createIcons();

    document.getElementById('room-scenes-back').addEventListener('click', function (event) {
      event.preventDefault();
      if (history.length > 1) history.back();
      else location.href = 'nexus-home.html';
    });
