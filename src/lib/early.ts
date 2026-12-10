// Scripts executados no <head> antes da primeira pintura (sem "use client": usados pelo layout no servidor).
export const FS_LEVELS = [0.9, 1, 1.12, 1.25, 1.4, 1.6];
export const fontSizeScript = `try{var f=+localStorage.getItem('br-fs');var L=${JSON.stringify(FS_LEVELS)};if(L[f])document.documentElement.style.setProperty('--fs',L[f])}catch(e){}`;
export const langScript = `try{var l=localStorage.getItem('br-lang');if(l==='en'||l==='es')document.documentElement.lang=l}catch(e){}`;
