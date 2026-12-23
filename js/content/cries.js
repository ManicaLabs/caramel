/* ============ CRIS DES ANIMAUX (v2.12) ============
   Petits sons synthétiques, doux et courts (< 1,2 s), joués quand on caresse l'animal (js/core/audio.js, cry) ; une espèce
   absente d'ici garde le petit hennissement de la v11. Une note : f → to = fréquences de départ et d'arrivée (Hz),
   dur = durée (s), at = départ (s), gain, type = forme d'onde, ou noise = souffle filtré autour de f. */
export const CRIES = Object.freeze({
  /* bêlement doux du panda */
  panda: [{ f:420, to:360, dur:.12, gain:.09, type:'triangle' }, { f:400, to:340, dur:.12, at:.14, gain:.09, type:'triangle' }, { f:380, to:300, dur:.2, at:.28, gain:.08, type:'triangle' }],
  /* gazouillis aigu */
  redpanda: [{ f:880, to:1180, dur:.09, gain:.07 }, { f:980, to:1320, dur:.09, at:.12, gain:.07 }, { f:1180, to:820, dur:.16, at:.24, gain:.06 }],
  /* grondement grave puis claquement de mâchoire */
  croc: [{ f:92, to:70, dur:.42, gain:.12, type:'sawtooth' }, { f:900, dur:.05, at:.46, gain:.16, noise:true }],
  /* « hon-hon-hon » de l'hippopotame */
  hippo: [{ f:130, to:96, dur:.2, gain:.12, type:'triangle' }, { f:150, to:104, dur:.16, at:.26, gain:.12, type:'triangle' }, { f:140, to:90, dur:.26, at:.46, gain:.11, type:'triangle' }],
  /* sifflement */
  snake: [{ f:5200, dur:.5, gain:.07, noise:true }, { f:6400, dur:.22, at:.54, gain:.05, noise:true }],
  /* « ouic ouic » */
  guinea: [{ f:900, to:1700, dur:.12, gain:.07 }, { f:940, to:1800, dur:.12, at:.17, gain:.07 }, { f:1000, to:2000, dur:.18, at:.34, gain:.07 }],
  /* hurlement */
  wolf: [{ f:300, to:520, dur:.28, gain:.09, type:'triangle' }, { f:520, to:500, dur:.4, at:.26, gain:.09, type:'triangle' }, { f:500, to:330, dur:.34, at:.64, gain:.07, type:'triangle' }],
  /* feulement grave */
  tiger: [{ f:150, to:210, dur:.16, gain:.1, type:'sawtooth' }, { f:210, to:80, dur:.42, at:.15, gain:.11, type:'sawtooth' }, { f:480, dur:.4, at:.12, gain:.05, noise:true }],
  /* cacardement */
  flamingo: [{ f:460, to:400, dur:.11, gain:.08, type:'sawtooth' }, { f:500, to:420, dur:.11, at:.16, gain:.08, type:'sawtooth' }, { f:440, to:360, dur:.2, at:.32, gain:.07, type:'sawtooth' }],
  /* fredonnement très grave */
  giraffe: [{ f:112, to:128, dur:.5, gain:.13 }, { f:128, to:104, dur:.5, at:.46, gain:.12 }],
  /* petites tapes de la patte, puis un couinement */
  rabbit: [{ f:170, to:80, dur:.08, gain:.14 }, { f:170, to:80, dur:.08, at:.14, gain:.14 }, { f:1250, to:1500, dur:.08, at:.32, gain:.05 }],
  /* « boing » et petite toux */
  kangaroo: [{ f:180, to:520, dur:.18, gain:.1, type:'triangle' }, { f:260, to:170, dur:.09, at:.26, gain:.09, type:'square' }, { f:250, to:160, dur:.1, at:.38, gain:.08, type:'square' }]
});
