/* runs in <head> before paint (CSP: no inline scripts): skip the intro on repeat visits in this tab */
try { if (sessionStorage.jrIntro) document.documentElement.classList.add("nointro"); sessionStorage.jrIntro = 1; } catch (e) {}
