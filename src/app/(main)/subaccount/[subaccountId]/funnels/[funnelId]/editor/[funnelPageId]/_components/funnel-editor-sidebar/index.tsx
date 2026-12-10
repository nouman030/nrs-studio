'use client'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { useEditor } from '@/providers/editor/editor-provider'
import clsx from 'clsx'
import React from 'react'
import TabList from './tabs'
import SettingsTab from './tabs/settings-tab'
import MediaBucketTab from './tabs/media-bucket-tab'
import ComponentsTab from './tabs/components-tab'
import LayersTab from './tabs/layers-tab'

type Props = {
  subaccountId: string
}

const FunnelEditorSidebar = ({ subaccountId }: Props) => {
  const { state, dispatch } = useEditor()

  return (
    <div className="fixed right-0 top-0 h-[100vh]">
      <Sheet
        open={true}
        modal={false}
      >
        <Tabs
          className="w-full h-full"
          defaultValue="Settings"
        >
          <SheetContent
            showX={false}
            side="right"
            className={clsx(
              '!fixed !right-0 !top-[97px] !mt-0 !h-[calc(100vh-97px)] !w-[384px] !max-w-none !p-0 !z-[40] border-l border-border/50 bg-background/95 backdrop-blur-sm shadow-lg overflow-hidden transition-all',
              state.editor.previewMode ? '!hidden' : '!flex flex-row'
            )}
          >
            <div className="grid flex-1 min-w-0 content-start gap-4 h-full pb-36 overflow-y-auto overflow-x-hidden">
              <TabsContent value="Settings" className="mt-0">
                <SheetHeader className="text-left p-6 border-b border-border/50">
                  <SheetTitle className="text-xl font-semibold">Styles</SheetTitle>
                  <SheetDescription className="text-sm text-muted-foreground">
                    Show your creativity! You can customize every component as you
                    like.
                  </SheetDescription>
                </SheetHeader>
                <SettingsTab />
              </TabsContent>
              <TabsContent value="Media" className="mt-0">
                <MediaBucketTab subaccountId={subaccountId} />
              </TabsContent>
              <TabsContent value="Components" className="mt-0">
                <SheetHeader className="text-left p-6 border-b border-border/50">
                  <SheetTitle className="text-xl font-semibold">Components</SheetTitle>
                  <SheetDescription className="text-sm text-muted-foreground">
                    You can drag and drop components on the canvas
                  </SheetDescription>
                </SheetHeader>
                <ComponentsTab />
              </TabsContent>
              <TabsContent value="Layers" className="mt-0">
                <LayersTab />
              </TabsContent>
            </div>
            <div className="w-16 shrink-0 border-l border-border/50 p-0 bg-background/95">
              <TabList />
            </div>
          </SheetContent>
        </Tabs>
      </Sheet>
    </div>
  )
}

export default FunnelEditorSidebar
