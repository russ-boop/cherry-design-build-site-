// Fade sections in as they scroll into view
(function(){
  var els=document.querySelectorAll('.band .in > h2, .band .lede, .card, .steps li, .split > div, .faq details, .cta .in, .mgrid article, .pj-fig, .rv-card');
  if(!('IntersectionObserver' in window)) return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
  els.forEach(function(el,i){el.classList.add('rv');el.style.transitionDelay=(i%4)*70+'ms';io.observe(el);});
})();
