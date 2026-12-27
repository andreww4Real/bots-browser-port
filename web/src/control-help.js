// CLobby projects the shipped control guide at (150, 16) in the 800×600 stage.
export const CONTROL_HELP_IMAGE = '/assets/ui/ui_help.png';
const guides = new WeakMap();

export function handleControlHelpKey(event, toggle) {
  if(event.key!=='F1'||event.ctrlKey||event.altKey||event.metaKey||event.defaultPrevented)return false;
  event.preventDefault();
  if(!event.repeat)toggle();
  return true;
}

export function isControlHelpOpen(parent) {
  return Boolean(guides.get(parent)?.dialog.isConnected);
}

export function toggleControlHelp(parent, options) {
  if(isControlHelpOpen(parent)){
    guides.get(parent).close();
    return null;
  }
  return openControlHelp(parent,options);
}

export function openControlHelp(parent, { onClose } = {}) {
  const document = parent.ownerDocument;
  const previousFocus = document.activeElement;
  previousFocus?.resetNativeHover?.();
  const dialog = document.createElement('div');
  dialog.className = 'ui-modal control-help';
  dialog.tabIndex = -1;
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', 'Default game controls');

  const guide = document.createElement('img');
  guide.src = CONTROL_HELP_IMAGE;
  guide.width = 500;
  guide.height = 568;
  guide.alt = 'Original default controls. Arrow keys walk. Double-tap an arrow to run. V attacks, C jumps, X guards, and Z transforms at full gauge. Hold X and press V to fire the gun or C to use the active skill. In Base, G and B command mercenaries. Enter opens chat. F1 toggles this guide.';

  const close = () => {
    guides.delete(parent);
    dialog.remove();
    if (previousFocus?.isConnected) {
      previousFocus.focus();
      previousFocus.resetNativeHover?.();
    }
    onClose?.();
  };
  dialog.addEventListener('click', close);
  dialog.addEventListener('keydown', event => {
    if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault();
      event.stopPropagation();
      if (event.key === 'Escape' && !event.repeat) close();
    }
  });
  dialog.append(guide);
  parent.append(dialog);
  guides.set(parent,{dialog,close});
  dialog.focus();
  return dialog;
}
