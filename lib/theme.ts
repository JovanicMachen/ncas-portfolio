/** Inline script for <head>: apply the saved theme before first paint (no flash). */
export const themeScript = `try{if(localStorage.getItem('theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}`;
