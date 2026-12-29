// Replace the previous player entirely so a hidden episode cannot keep playing.
(() => {
  let restore;
  for (const player of document.querySelectorAll('.player')) {
    const button = player.querySelector('button');
    const link = player.nextElementSibling.querySelector('a');
    button.addEventListener('click', () => {
      restore?.();
      const video = document.createElement('iframe');
      video.title = player.closest('article').querySelector('h2').textContent + ' on YouTube';
      video.referrerPolicy = 'strict-origin-when-cross-origin';
      video.allow = 'encrypted-media; picture-in-picture; fullscreen';
      video.src = 'https://www.youtube-nocookie.com/embed/' + new URL(link.href).pathname.slice(1) + '?playsinline=1';
      player.replaceChildren(video);
      video.focus({preventScroll: true});
      restore = () => player.replaceChildren(button);
    });
  }
})();
