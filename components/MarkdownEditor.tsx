"use client";

import {
  MDXEditor as Editor,
  headingsPlugin,
  listsPlugin,
  quotePlugin,
  thematicBreakPlugin,
  toolbarPlugin,
  BoldItalicUnderlineToggles,
  ListsToggle,
  BlockTypeSelect,
  type MDXEditorMethods,
} from "@mdxeditor/editor";
import "@mdxeditor/editor/style.css";
import { forwardRef } from "react";

type Props = {
  markdown: string;
  onChange: (value: string) => void;
};

const MarkdownEditor = forwardRef<MDXEditorMethods, Props>(
  ({ markdown, onChange }, ref) => {
    return (
      <Editor
        ref={ref}
        markdown={markdown}
        onChange={onChange}
        plugins={[
          headingsPlugin(),
          listsPlugin(),
          quotePlugin(),
          thematicBreakPlugin(),
          toolbarPlugin({
            toolbarContents: () => (
              <>
                <BoldItalicUnderlineToggles />
                <ListsToggle />
                <BlockTypeSelect />
              </>
            ),
          }),
        ]}
      />
    );
  }
);

MarkdownEditor.displayName = "MarkdownEditor";
export default MarkdownEditor;
