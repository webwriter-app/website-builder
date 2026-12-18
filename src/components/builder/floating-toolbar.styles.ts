import { css } from "lit";

export const floatingToolbarStyles = css`
  /* ===== Floating toolbar ===== */

  .floating-toolbar-wrap {
    position: absolute;
    top: 12px;
    right: 12px;
    z-index: 30;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    gap: 13px;
    max-width: calc(100% - 24px);
    --wb-accent: var(--ww-theme-accent-1, #1565c0);
    --wb-accent-strong: var(--ww-theme-accent-1, #0d47a1);
    transition: opacity 120ms ease;
  }

  .floating-toolbar-wrap.toolbar-hidden {
    opacity: 0;
    pointer-events: none;
  }

  /*
   * Row 1: pill extends LEFT from the toggle.
   * Fixed height = toggle height so the layout dropdown (row 2) never shifts.
   */
  .toolbar-top-row {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-end;
    gap: 6px;
    height: 36px;
  }

  /* + / × toggle — always rightmost, never moves */
  .toolbar-toggle {
    width: 36px;
    height: 36px;
    border-radius: 999px;
    background: var(--wb-accent);
    border: none;
    color: #fff;
    font-size: 22px;
    line-height: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(33, 150, 243, 0.45);
    transition:
      transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1),
      background 140ms ease;
    user-select: none;
    flex-shrink: 0;
  }

  .toolbar-toggle:hover {
    background: var(--wb-accent-strong);
  }
  .toolbar-toggle.open {
    transform: rotate(45deg);
    background: var(--wb-accent-strong);
  }

  /* Pill — same height as toggle; slides out from behind the + button */
  .toolbar-pill {
    display: flex;
    align-items: center;
    gap: 1px;
    height: 45px;
    box-sizing: border-box;
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 999px;
    padding: 3px 6px;
    transform-origin: right center;
    animation: pillIn 180ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
  }

  @keyframes pillIn {
    from {
      opacity: 0;
      clip-path: inset(0 0 0 100%);
      transform: translateX(8px);
    }
    to {
      opacity: 1;
      clip-path: inset(0 0 0 0%);
      transform: translateX(0);
    }
  }

  .toolbar-icon-btn {
    min-width: 40px;
    height: 38px;
    padding-inline: 5px;
    border-radius: 999px;
    border: none;
    background: transparent;
    color: #1a1a2e;
    cursor: pointer;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1px;
    transition:
      background 120ms ease,
      color 120ms ease;
    user-select: none;
  }

  .toolbar-icon-btn:hover {
    background: #f0f7ff;
    color: #0d47a1;
  }
  .toolbar-icon-btn.search-btn {
    color: #1565c0;
  }
  .toolbar-icon-btn.search-btn:hover {
    background: #e3f2fd;
    color: #1565c0;
  }

  .toolbar-icon-btn  {
    font-size: 13px;
    font-weight: 700;
    line-height: 1;
  }

  .tb-glyph {
    font-size: 26px;
    line-height: 1;
    font-weight: 700;
  }

    .tb-glyph-icon {
    font-size: 20px;
    line-height: 1;
    font-weight: 700;
  }

  .toolbar-icon-btn .tb-label {
    font-size: 10px;
    white-space: nowrap;
    font-weight: 500;
    line-height: 1;
  }

  .toolbar-divider {
    width: 1px;
    height: 18px;
    background: rgba(0, 0, 0, 0.1);
    margin: 0 3px;
    flex-shrink: 0;
  }

  /* ===== Layout dropdown (row 2) — right-aligned under the toggle ===== */

  .layout-dropdown-wrap {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: flex-end;
  }

  .layout-dropdown-btn {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px 5px 13px;
    min-height: 28px;
    background: var(--wb-accent);
    color: #fff;
    border: none;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 4px 14px rgba(33, 150, 243, 0.35);
    transition: background 140ms ease;
    user-select: none;
    white-space: nowrap;
  }

  .layout-dropdown-btn:hover {
    background: var(--wb-accent-strong);
  }

  .layout-dropdown-btn .dd-arrow {
    font-size: 9px;
    transition: transform 200ms cubic-bezier(0.2, 0.8, 0.2, 1);
    display: inline-block;
    opacity: 0.85;
  }
  .layout-dropdown-btn .dd-arrow.up {
    transform: rotate(180deg);
  }

  .layout-dropdown-list {
    position: absolute;
    top: calc(100% + 5px);
    right: 0;
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 14px;
    padding: 4px;
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.14);
    min-width: 115px;
    animation: dropdownIn 140ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
    z-index: 40;
  }

  @keyframes dropdownIn {
    from {
      opacity: 0;
      transform: translateY(-4px) scale(0.98);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  .layout-dropdown-item {
    display: block;
    width: 100%;
    padding: 7px 14px;
    background: transparent;
    border: none;
    border-radius: 10px;
    font-size: 13px;
    font-weight: 500;
    color: #374151;
    cursor: pointer;
    text-align: left;
    transition:
      background 100ms ease,
      color 100ms ease;
  }

  .layout-dropdown-item:hover {
    background: #f0f7ff;
    color: #0d47a1;
  }
  .layout-dropdown-item.active {
    background: #e3f2fd;
    color: #1565c0;
    font-weight: 600;
  }

  /* ===== Touch and narrow containers ===== */

  @media (pointer: coarse) {
    .toolbar-toggle {
      width: 44px;
      height: 44px;
    }

    .toolbar-top-row {
      height: 44px;
    }

    .toolbar-icon-btn {
      min-width: 44px;
      height: 44px;
    }

    .toolbar-pill {
      height: 52px;
    }

    .layout-dropdown-btn {
      min-height: 44px;
    }

    .layout-dropdown-item {
      min-height: 44px;
    }
  }

  @container (max-width: 520px) {
    .floating-toolbar-wrap:not(:has(.toolbar-pill, .group-toolbar)) {
      flex-direction: row-reverse;
      align-items: center;
    }

    .toolbar-top-row {
      height: auto;
      min-height: 36px;
      align-items: flex-start;
    }

    .toolbar-pill {
      flex-wrap: wrap;
      justify-content: center;
      height: auto;
      min-height: 45px;
      max-width: calc(100cqw - 90px);
      border-radius: 22px;
    }
  }
`;
