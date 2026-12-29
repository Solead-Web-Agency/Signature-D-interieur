/**
 * L'en-tête reste en haut et prend la couleur de la pièce qu'il survole.
 *  mur   : fond grège            nuit  : fond encre
 *  photo : transparent, clair    clair : transparent, encre
 * Une section l'annonce avec `data-bar` ; sans rien, c'est « mur ».
 */
export type Tone = 'mur' | 'nuit' | 'photo' | 'clair';

export function readTone(height: number): Tone {
  const line = height * 0.55;
  let tone: Tone = 'mur';
  document.querySelectorAll<HTMLElement>('[data-bar]').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.top > line || r.bottom <= line) return;
    const kind = el.dataset.bar;
    const p = parseFloat(el.style.getPropertyValue('--p'));
    // Une porte ne passe sous l'en-tête qu'une fois presque ouverte ; avant, c'est le mur.
    if (kind === 'porte') tone = Number.isNaN(p) || p > 0.86 ? 'photo' : 'mur';
    // Les deux matières qui coulissent : dès qu'elles s'écartent, on voit le mur derrière.
    else if (kind === 'coulisse') tone = !(p > 0.02) && r.top > line - window.innerHeight ? 'photo' : 'mur';
    // Ouverture de l'accueil : le fond arrive quand le logo se pose dans l'en-tête.
    else if (kind === 'clair') tone = r.top > -window.innerHeight * 0.4 ? 'clair' : 'mur';
    else tone = kind as Tone;
  });
  return tone;
}
