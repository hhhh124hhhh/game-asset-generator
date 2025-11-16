'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useCollections } from '@/hooks/use-collections'
import { useToast } from '@/components/ui/use-toast'
import { GeneratedAsset } from '@/types'
import { Plus, Folder, Edit3, Trash2, Check, X } from 'lucide-react'

interface CollectionDialogProps {
  asset: GeneratedAsset
  children: React.ReactNode
}

export function CollectionDialog({ asset, children }: CollectionDialogProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [selectedCollections, setSelectedCollections] = useState<string[]>([])
  const [isCreating, setIsCreating] = useState(false)
  const [newCollectionName, setNewCollectionName] = useState('')
  const [newCollectionDesc, setNewCollectionDesc] = useState('')
  
  const { 
    collections, 
    addToCollection, 
    removeFromCollection, 
    createCollection, 
    deleteCollection,
    isAssetInCollection
  } = useCollections()
  
  const { toast } = useToast()

  // 打开对话框时初始化选中状态
  const handleOpen = () => {
    const assetCollections = collections.filter(collection => 
      isAssetInCollection(collection.id, asset.id)
    )
    setSelectedCollections(assetCollections.map(c => c.id))
    setIsOpen(true)
  }

  // 切换收藏状态
  const toggleCollection = (collectionId: string) => {
    if (selectedCollections.includes(collectionId)) {
      removeFromCollection(collectionId, asset.id)
      setSelectedCollections(prev => prev.filter(id => id !== collectionId))
      toast({
        title: "已移除",
        description: "素材已从收藏夹中移除",
      })
    } else {
      addToCollection(collectionId, asset)
      setSelectedCollections(prev => [...prev, collectionId])
      toast({
        title: "已收藏",
        description: "素材已添加到收藏夹",
      })
    }
  }

  // 创建新收藏夹
  const handleCreateCollection = () => {
    if (!newCollectionName.trim()) {
      toast({
        title: "输入错误",
        description: "请输入收藏夹名称",
        variant: "destructive"
      })
      return
    }

    const id = createCollection(newCollectionName.trim(), newCollectionDesc.trim())
    addToCollection(id, asset)
    setSelectedCollections(prev => [...prev, id])
    setNewCollectionName('')
    setNewCollectionDesc('')
    setIsCreating(false)
    
    toast({
      title: "创建成功",
      description: `收藏夹 "${newCollectionName}" 已创建并添加素材`,
    })
  }

  // 删除收藏夹
  const handleDeleteCollection = (collectionId: string, collectionName: string) => {
    if (window.confirm(`确定要删除收藏夹 "${collectionName}" 吗？此操作不可撤销。`)) {
      deleteCollection(collectionId)
      setSelectedCollections(prev => prev.filter(id => id !== collectionId))
      toast({
        title: "已删除",
        description: `收藏夹 "${collectionName}" 已删除`,
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div onClick={handleOpen}>
          {children}
        </div>
      </DialogTrigger>
      
      <DialogContent className="max-w-md bg-slate-900 border-slate-700 text-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Folder className="h-5 w-5 text-primary" />
            管理收藏
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* 现有收藏夹列表 */}
          <div className="space-y-3 max-h-40 overflow-y-auto">
            {collections.length === 0 ? (
              <div className="text-center py-4 text-slate-400">
                <Folder className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p className="text-sm">还没有收藏夹</p>
              </div>
            ) : (
              collections.map((collection) => (
                <motion.div
                  key={collection.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-800 hover:bg-slate-700 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => toggleCollection(collection.id)}
                      className={`h-8 w-8 rounded-full ${
                        selectedCollections.includes(collection.id) 
                          ? 'bg-blue-600 text-white hover:bg-blue-700' 
                          : 'border border-slate-600 text-slate-300 hover:text-white'
                      }`}
                    >
                      {selectedCollections.includes(collection.id) ? (
                        <Check className="h-4 w-4" />
                      ) : (
                        <Plus className="h-4 w-4" />
                      )}
                    </Button>
                    
                    <div>
                      <p className="text-sm font-medium text-white">{collection.name}</p>
                      {collection.description && (
                        <p className="text-xs text-slate-400">{collection.description}</p>
                      )}
                      <p className="text-xs text-slate-400">{collection.assets.length}个素材</p>
                    </div>
                  </div>
                  
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteCollection(collection.id, collection.name)}
                    className="text-red-400 hover:text-red-300 hover:bg-red-400/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </motion.div>
              ))
            )}
          </div>
          
          {/* 创建新收藏夹 */}
          {!isCreating ? (
            <Button
              variant="outline"
              onClick={() => setIsCreating(true)}
              className="w-full flex items-center gap-2 border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              <Plus className="h-4 w-4" />
              创建新收藏夹
            </Button>
          ) : (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="space-y-3 p-3 bg-slate-800 rounded-lg"
            >
              <Input
                placeholder="收藏夹名称"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-400"
              />
              
              <Textarea
                placeholder="收藏夹描述（可选）"
                value={newCollectionDesc}
                onChange={(e) => setNewCollectionDesc(e.target.value)}
                className="bg-slate-700 border-slate-600 text-white placeholder-slate-400 resize-none h-16"
              />
              
              <div className="flex gap-2">
                <Button 
                  onClick={handleCreateCollection}
                  className="flex-1"
                  disabled={!newCollectionName.trim()}
                >
                  创建
                </Button>
                
                <Button 
                  variant="outline"
                  onClick={() => {
                    setIsCreating(false)
                    setNewCollectionName('')
                    setNewCollectionDesc('')
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}