(() => {
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('achievementModal')?.classList.contains('open'))window.closeAchievementGallery();if(e.key==='Escape'&&document.getElementById('eduPopup')?.style.display==='flex')window.closeEduPopup();if(e.key==='Escape')window.closeMobileWheel?.(true)});
  document.getElementById('eduPopup')?.addEventListener('click',e=>{if(e.target.id==='eduPopup')window.closeEduPopup()});
  document.getElementById('achievementModal')?.addEventListener('click',e=>{if(e.target.id==='achievementModal')window.closeAchievementGallery()});
  // Close radial menu on outside tap and allow Escape.
  document.addEventListener('pointerdown',e=>{const wheel=document.getElementById('mobileWheel');if(wheel?.classList.contains('wheel-open')&&!wheel.contains(e.target))window.closeMobileWheel?.(true)});
  // Add active-section indication to desktop navigation.
  const links=[...document.querySelectorAll('.nav-links a[href^="#"]')];
  if('IntersectionObserver' in window){const obs=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){links.forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+entry.target.id))}}),{rootMargin:'-35% 0px -55% 0px'});document.querySelectorAll('section[id]').forEach(s=>obs.observe(s))}
})();