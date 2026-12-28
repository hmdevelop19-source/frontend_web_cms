import { ReactNodeViewRenderer } from '@tiptap/react';
import Image from '@tiptap/extension-image';
import ResizableImageNodeView from './ResizableImageNodeView';

export default Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: 'auto',
        parseHTML: (element) => element.getAttribute('width') || element.style.width || 'auto',
        renderHTML: (attributes) => {
          if (attributes.width === 'auto') return {};
          return {
            width: attributes.width,
            style: `width: ${attributes.width}; max-width: 100%; height: auto;`,
          };
        },
      },
      textAlign: {
        default: 'left',
        parseHTML: (element) => element.style.textAlign || element.getAttribute('data-align') || 'left',
        renderHTML: (attributes) => {
          if (attributes.textAlign === 'left') return {};

          let style = `text-align: ${attributes.textAlign};`;
          if (attributes.textAlign === 'center') {
            style += ' display: block; margin-left: auto; margin-right: auto;';
          } else if (attributes.textAlign === 'right') {
            style += ' display: block; margin-left: auto; margin-right: 0;';
          }

          return {
            style,
            'data-align': attributes.textAlign,
          };
        },
      },
    };
  },

  addNodeView() {
    return ReactNodeViewRenderer(ResizableImageNodeView);
  },
});
