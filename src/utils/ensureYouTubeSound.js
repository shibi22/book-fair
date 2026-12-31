/**
 * Watches a YouTube IFrame Player instance and automatically unmutes it
 * whenever the player reports muted state (unless manually muted by user).
 *
 * @param {object} player - YT.Player instance
 * @param {object} options
 * @param {() => boolean} options.isUserMuted - Returns true if user explicitly muted
 * @param {(muted: boolean) => void} options.onMuteState - Syncs React UI mute state
 * @returns {() => void} Cleanup function
 */
export function startYouTubeSoundGuard(player, { isUserMuted, onMuteState }) {
  if (!player) return () => {};

  const tryUnmute = () => {
    if (isUserMuted()) return;
    try {
      const muted = typeof player.isMuted === 'function' ? player.isMuted() : false;
      const vol = typeof player.getVolume === 'function' ? player.getVolume() : 100;
      if (muted || vol === 0) {
        player.unMute?.();
        player.setVolume?.(100);
        const state = player.getPlayerState?.();
        if (state !== 1 && state !== 3) {
          player.playVideo?.();
        }
      }
      const stillMuted = typeof player.isMuted === 'function' ? player.isMuted() : false;
      onMuteState(stillMuted);
    } catch {
      // Ignore transient YouTube API readiness errors
    }
  };

  // Run immediately and then poll every 800ms
  tryUnmute();
  const intervalId = setInterval(tryUnmute, 800);

  // Also unlock audio on the very first user gesture
  const onGesture = () => tryUnmute();
  window.addEventListener('pointerdown', onGesture, { passive: true });
  window.addEventListener('touchstart', onGesture, { passive: true });
  window.addEventListener('click', onGesture, { passive: true });
  window.addEventListener('keydown', onGesture, { passive: true });

  return () => {
    clearInterval(intervalId);
    window.removeEventListener('pointerdown', onGesture);
    window.removeEventListener('touchstart', onGesture);
    window.removeEventListener('click', onGesture);
    window.removeEventListener('keydown', onGesture);
  };
}
