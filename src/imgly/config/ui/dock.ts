/**
 * Dock Configuration - Photo Tools and Asset Panel
 *
 * Configure the dock to control which photo editing tools and asset libraries appear.
 *
 * ## `'ly.img.assetLibrary.dock'`
 *
 * A pre-defined component that opens a panel with asset libraries.
 *
 * - `id` - Component ID (e.g., `'ly.img.assetLibrary.dock'`)
 * - `key` - Unique identifier for this entry
 * - `label` - Translation key for the button label
 * - `icon` - Icon name (e.g., `'@imgly/Text'`, `'@imgly/Sticker'`)
 * - `entries` - Array of asset source IDs to display
 * - `onClick` - Custom click handler (overrides default behavior)
 * - `isSelected` - Boolean or function to control selected state
 * - `isDisabled` - Boolean or function to control disabled state
 * - `tooltip` - Text or translation key, or a function returning one, for the button tooltip
 * - `size` - Button size: `'normal'` | `'large'`
 * - `variant` - Button variant: `'regular'` | `'plain'`
 * - `color` - Button color: `'accent'` | `'danger'`
 *
 * @see https://img.ly/docs/cesdk/js/user-interface/customization/dock-cb916c/
 * @see https://img.ly/docs/cesdk/js/user-interface/appearance/icons-679e32/
 */

import type CreativeEditorSDK from '@cesdk/cesdk-js';

/**
 * Configure the dock panel layout for photo editing.
 *
 * @param cesdk - The CreativeEditorSDK instance to configure
 */
export function setupDock(cesdk: CreativeEditorSDK): void {
  const { engine, ui } = cesdk;

  // ============================================================================
  // DOCK APPEARANCE SETTINGS
  // Configure how the dock looks
  // ============================================================================

  // #region Dock Appearance
  cesdk.features.configure({
    'ly.img.dock': {
      // Show text labels under dock icons
      hideLabels: false,
      // Icon size: 'normal' or 'large'
      iconSize: 'large'
    }
  });
  // #endregion

  // ============================================================================
  // DOCK ORDER
  // Configure photo editing tools and asset libraries
  // ============================================================================

  // Adjust, Filter and Effects edit the page's image, so a page with a color
  // or gradient fill disables them.
  const pageHasNoImage = () => {
    const page = engine.scene.getCurrentPage();
    if (page == null || !engine.block.supportsFill(page)) return true;
    const fill = engine.block.getFill(page);
    if (fill == null || !engine.block.isValid(fill)) return true;
    const fillType = engine.block.getType(fill);
    return (
      fillType !== '//ly.img.ubq/fill/image' &&
      fillType !== '//ly.img.ubq/fill/video'
    );
  };
  // Disabled while the replace panel is open.
  const isImageToolDisabled = () =>
    pageHasNoImage() ||
    cesdk.panels.getState('ly.img.panel.replace').status !== 'closed';
  const requiresImageTooltip = () =>
    pageHasNoImage() ? 'photoEditor.dock.requiresImage' : undefined;
  // A library button is selected while the library shows its entry.
  const isLibraryShowing = (entry: string) =>
    cesdk.panels
      .getState('ly.img.panel.assetLibrary')
      .payload?.entries?.join() === entry;

  // #region Dock Order
  ui.setComponentOrder({ in: 'ly.img.dock' }, [
    'ly.img.spacer',

    // ============================
    // Photo Editing Tools
    // ============================
    {
      id: 'ly.img.assetLibrary.dock',
      key: 'ly.img.crop',
      icon: '@imgly/Crop',
      label: 'ly.img.crop.dock.label',
      entries: [],
      isSelected: () =>
        cesdk.panels.getState('ly.img.panel.crop').status !== 'closed',
      onClick: () => {
        const page = engine.scene.getCurrentPage();
        if (page == null) return;

        if (engine.editor.getEditMode() === 'Crop') {
          engine.editor.setEditMode('Transform');
        } else {
          cesdk.panels.close('*');
          engine.block.select(page);
          engine.editor.setEditMode('Crop');
          // Open the crop panel in the same click, so the side doesn't start to close first.
          if (
            cesdk.features.evaluate('ly.img.crop', { blockId: page }).open ===
            'auto'
          ) {
            cesdk.panels.open('ly.img.panel.crop');
          }
        }
      }
    },
    {
      id: 'ly.img.assetLibrary.dock',
      key: 'ly.img.adjustment',
      icon: '@imgly/Adjustments',
      label: 'ly.img.adjustment.dock.label',
      entries: [],
      isDisabled: isImageToolDisabled,
      tooltip: requiresImageTooltip,
      isSelected: () =>
        cesdk.panels.getState('ly.img.panel.adjustments').status !== 'closed',
      onClick: () => {
        const panelId = 'ly.img.panel.adjustments';
        if (cesdk.panels.getState(panelId).status !== 'closed') {
          cesdk.panels.close(panelId);
          return;
        }

        const page = engine.scene.getCurrentPage();
        if (page == null) return;

        engine.editor.setEditMode('Transform');
        engine.block.select(page);
        cesdk.panels.open(panelId);
      }
    },
    {
      id: 'ly.img.assetLibrary.dock',
      key: 'ly.img.filter',
      icon: '@imgly/Filter',
      label: 'ly.img.filter.dock.label',
      entries: [],
      isDisabled: isImageToolDisabled,
      tooltip: requiresImageTooltip,
      isSelected: () =>
        cesdk.panels.getState('ly.img.panel.filters').status !== 'closed',
      onClick: () => {
        const panelId = 'ly.img.panel.filters';
        if (cesdk.panels.getState(panelId).status !== 'closed') {
          cesdk.panels.close(panelId);
          return;
        }

        const page = engine.scene.getCurrentPage();
        if (page == null) return;

        engine.editor.setEditMode('Transform');
        engine.block.select(page);
        cesdk.panels.open(panelId);
      }
    },
    {
      id: 'ly.img.assetLibrary.dock',
      key: 'ly.img.effects',
      icon: '@imgly/Effects',
      label: 'ly.img.effects.dock.label',
      entries: [],
      isDisabled: isImageToolDisabled,
      tooltip: requiresImageTooltip,
      isSelected: () =>
        cesdk.panels.getState('ly.img.panel.effects').status !== 'closed',
      onClick: () => {
        const panelId = 'ly.img.panel.effects';
        if (cesdk.panels.getState(panelId).status !== 'closed') {
          cesdk.panels.close(panelId);
          return;
        }

        const page = engine.scene.getCurrentPage();
        if (page == null) return;

        engine.editor.setEditMode('Transform');
        engine.block.select(page);
        cesdk.panels.open(panelId);
      }
    },

    // ============================
    // Separator
    // ============================
    {
      id: 'ly.img.separator',
      key: 'ly.img.separator'
    },

    // ============================
    // Asset Libraries (Text, Shapes, Stickers)
    // ============================
    {
      id: 'ly.img.assetLibrary.dock',
      key: 'ly.img.text',
      icon: '@imgly/Text',
      label: 'libraries.ly.img.text.label',
      isSelected: () => {
        return isLibraryShowing('ly.img.text');
      },
      onClick: () => {
        const isOpen = isLibraryShowing('ly.img.text');
        if (isOpen) {
          cesdk.panels.close('ly.img.panel.assetLibrary');
        } else {
          cesdk.panels.open('ly.img.panel.assetLibrary', {
            payload: {
              entries: ['ly.img.text'],
              title: 'libraries.ly.img.text.label'
            }
          });
        }
      }
    },
    {
      id: 'ly.img.assetLibrary.dock',
      key: 'ly.img.vector.shape',
      icon: '@imgly/Shapes',
      label: 'libraries.ly.img.vector.shape.label',
      isSelected: () => {
        return isLibraryShowing('ly.img.vector.shape');
      },
      onClick: () => {
        const isOpen = isLibraryShowing('ly.img.vector.shape');
        if (isOpen) {
          cesdk.panels.close('ly.img.panel.assetLibrary');
        } else {
          cesdk.panels.open('ly.img.panel.assetLibrary', {
            payload: {
              entries: ['ly.img.vector.shape'],
              title: 'libraries.ly.img.vector.shape.label'
            }
          });
        }
      }
    },
    {
      id: 'ly.img.assetLibrary.dock',
      key: 'ly.img.sticker',
      icon: '@imgly/Sticker',
      label: 'libraries.ly.img.sticker.label',
      isSelected: () => {
        return isLibraryShowing('ly.img.sticker');
      },
      onClick: () => {
        const isOpen = isLibraryShowing('ly.img.sticker');
        if (isOpen) {
          cesdk.panels.close('ly.img.panel.assetLibrary');
        } else {
          cesdk.panels.open('ly.img.panel.assetLibrary', {
            payload: {
              entries: ['ly.img.sticker'],
              title: 'libraries.ly.img.sticker.label'
            }
          });
        }
      }
    },

    'ly.img.spacer'
  ]);
  // #endregion
}
