// PRZYKŁAD INTEGRACJI: Jak dodać collaboration do TaskDetailsModal
// Ten plik pokazuje wymagane zmiany w istniejącym komponencie

import { useState } from 'react'
import { Task } from '@/types'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'

// 🟢 NOWY IMPORT - Dodaj collaboration components
import { 
  CollaboratorManagement, 
  ActivityFeed, 
  CollaborativeComments,
  PresenceIndicator 
} from '@/components/collaboration'
import { useCollaboration } from '@/hooks/use-collaboration'

// 🟢 NOWY IMPORT - Ikony
import { Users, BellRinging } from '@phosphor-icons/react'

interface TaskDetailsModalProps {
  task: Task | null
  open: boolean
  onClose: () => void
  onUpdate: (taskId: string, updates: Partial<Task>) => void
}

export function TaskDetailsModal({ task, open, onClose, onUpdate }: TaskDetailsModalProps) {
  // Istniejący state...
  const [activeTab, setActiveTab] = useState('details')
  
  // 🟢 NOWY STATE - Dla collaboration
  const [showCollaborators, setShowCollaborators] = useState(false)
  
  // 🟢 NOWY HOOK - Collaboration
  const { 
    addActivity,
    activeCollaborators,
    activities,
    comments,
    notifications
  } = useCollaboration(task?.id)
  
  // Istniejące funkcje...
  const handleUpdateField = (updates: Partial<Task>) => {
    onUpdate(task!.id, updates)
    
    // 🟢 NOWE - Log activity po każdej zmianie
    if (updates.completed !== undefined) {
      addActivity({
        taskId: task!.id,
        userId: 'current-user-id', // Z useCollaboration lub spark.user()
        userName: 'Current User',
        type: 'status_change',
        action: updates.completed 
          ? 'oznaczył zadanie jako ukończone' 
          : 'oznaczył zadanie jako nieukończone'
      })
    }
    
    if (updates.priority !== undefined) {
      addActivity({
        taskId: task!.id,
        userId: 'current-user-id',
        userName: 'Current User',
        type: 'edit',
        action: `zmienił priorytet na P${updates.priority}`,
        details: { 
          field: 'priority', 
          oldValue: task!.priority, 
          newValue: updates.priority 
        }
      })
    }
  }
  
  if (!task) return null
  
  // Oblicz nieprzeczytane
  const unreadActivities = activities.filter(a => !a.isRead).length
  const unreadComments = 0 // Możesz dodać logikę dla nowych komentarzy
  
  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          {/* HEADER */}
          <div className="flex items-center justify-between p-6 border-b">
            <h2 className="text-xl font-semibold">{task.content}</h2>
            
            {/* 🟢 NOWE - Collaboration buttons */}
            <div className="flex items-center gap-2">
              {/* Presence Indicator */}
              <PresenceIndicator 
                taskId={task.id}
                showAssignButton
                onAssignClick={() => setShowCollaborators(true)}
                size="md"
                maxAvatars={4}
              />
              
              {/* Manage Collaborators Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowCollaborators(true)}
                className="gap-2"
              >
                <Users size={18} />
                Współpraca
                {activeCollaborators.length > 0 && (
                  <Badge variant="secondary" className="ml-1">
                    {activeCollaborators.length}
                  </Badge>
                )}
              </Button>
              
              {/* Notifications Indicator */}
              {(unreadActivities + unreadComments) > 0 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setActiveTab('activity')}
                  className="relative"
                >
                  <BellRinging size={18} className="text-primary" />
                  <Badge 
                    variant="destructive" 
                    className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]"
                  >
                    {unreadActivities + unreadComments}
                  </Badge>
                </Button>
              )}
            </div>
          </div>
          
          {/* TABS */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
            <TabsList className="px-6">
              <TabsTrigger value="details">Szczegóły</TabsTrigger>
              <TabsTrigger value="subtasks">
                Podzadania
                {task.subTasks && task.subTasks.length > 0 && (
                  <Badge variant="secondary" className="ml-2">
                    {task.subTasks.length}
                  </Badge>
                )}
              </TabsTrigger>
              
              {/* 🟢 NOWA ZAKŁADKA - Activity */}
              <TabsTrigger value="activity">
                Aktywność
                {unreadActivities > 0 && (
                  <Badge variant="destructive" className="ml-2">
                    {unreadActivities}
                  </Badge>
                )}
              </TabsTrigger>
              
              {/* 🟢 NOWA ZAKŁADKA - Comments */}
              <TabsTrigger value="comments">
                Komentarze
                <Badge variant="secondary" className="ml-2">
                  {comments.length}
                </Badge>
              </TabsTrigger>
              
              <TabsTrigger value="history">Historia</TabsTrigger>
            </TabsList>
            
            {/* Istniejące zakładki... */}
            <TabsContent value="details" className="p-6">
              {/* Twoja istniejąca zawartość szczegółów */}
            </TabsContent>
            
            <TabsContent value="subtasks" className="p-6">
              {/* Twoja istniejąca zawartość podzadań */}
            </TabsContent>
            
            {/* 🟢 NOWA ZAKŁADKA - Activity Feed */}
            <TabsContent value="activity" className="p-6">
              <ActivityFeed 
                taskId={task.id}
                maxHeight="h-[500px]"
              />
            </TabsContent>
            
            {/* 🟢 NOWA ZAKŁADKA - Collaborative Comments */}
            <TabsContent value="comments" className="p-6">
              <CollaborativeComments 
                taskId={task.id}
                maxHeight="h-[500px]"
              />
            </TabsContent>
            
            <TabsContent value="history" className="p-6">
              {/* Twoja istniejąca zawartość historii */}
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
      
      {/* 🟢 NOWY MODAL - Collaborator Management */}
      <CollaboratorManagement
        open={showCollaborators}
        onOpenChange={setShowCollaborators}
        taskId={task.id}
      />
    </>
  )
}

// ===================================================================
// PRZYKŁAD 2: Dodanie Presence Indicator do Task Card
// ===================================================================

import { PresenceIndicator } from '@/components/collaboration'

function TaskCard({ task }: { task: Task }) {
  return (
    <div className="p-4 border rounded-lg">
      <div className="flex items-start justify-between mb-2">
        <h3 className="font-medium">{task.content}</h3>
        
        {/* 🟢 NOWE - Pokazuj kto pracuje nad zadaniem */}
        <PresenceIndicator 
          taskId={task.id}
          size="sm"
          maxAvatars={3}
        />
      </div>
      
      <p className="text-sm text-muted-foreground">
        {task.description}
      </p>
    </div>
  )
}

// ===================================================================
// PRZYKŁAD 3: System Powiadomień w Header
// ===================================================================

import { useCollaboration } from '@/hooks/use-collaboration'
import { Bell } from '@phosphor-icons/react'

function Header() {
  const { notifications, markNotificationAsRead } = useCollaboration()
  const [showNotifications, setShowNotifications] = useState(false)
  
  const unreadCount = notifications.filter(n => !n.isRead).length
  
  return (
    <header className="flex items-center justify-between p-4 border-b">
      <h1>ProductivityAI</h1>
      
      <div className="flex items-center gap-4">
        {/* 🟢 NOWE - Notification Bell */}
        <Popover open={showNotifications} onOpenChange={setShowNotifications}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell size={20} />
              {unreadCount > 0 && (
                <Badge 
                  variant="destructive" 
                  className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]"
                >
                  {unreadCount}
                </Badge>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[380px] p-0" align="end">
            <div className="p-4 border-b">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold">Powiadomienia</h3>
                {unreadCount > 0 && (
                  <Badge variant="secondary">{unreadCount} nowych</Badge>
                )}
              </div>
            </div>
            <ScrollArea className="h-[400px]">
              <div className="p-2 space-y-2">
                {notifications.slice(0, 10).map(notif => (
                  <button
                    key={notif.id}
                    onClick={() => {
                      markNotificationAsRead(notif.id)
                      // Navigate to task/context
                    }}
                    className={cn(
                      "w-full p-3 rounded-lg text-left hover:bg-accent transition-colors",
                      !notif.isRead && "bg-primary/5"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className={cn(
                        "p-2 rounded-lg",
                        notif.type === 'mention' && "bg-pink-500/10 text-pink-500",
                        notif.type === 'assignment' && "bg-purple-500/10 text-purple-500",
                        notif.type === 'comment' && "bg-blue-500/10 text-blue-500"
                      )}>
                        {notif.type === 'mention' && <At size={16} />}
                        {notif.type === 'assignment' && <UserPlus size={16} />}
                        {notif.type === 'comment' && <ChatCircle size={16} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{notif.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                          {notif.message}
                        </p>
                        <time className="text-xs text-muted-foreground mt-1 block">
                          {formatDistanceToNow(new Date(notif.createdAt), {
                            addSuffix: true,
                            locale: pl
                          })}
                        </time>
                      </div>
                      {!notif.isRead && (
                        <div className="h-2 w-2 rounded-full bg-primary flex-shrink-0 mt-1" />
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
            {notifications.length === 0 && (
              <div className="p-12 text-center">
                <Bell size={32} className="text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Brak powiadomień</p>
              </div>
            )}
          </PopoverContent>
        </Popover>
      </div>
    </header>
  )
}

// ===================================================================
// BEST PRACTICES - Co pamiętać
// ===================================================================

/*
1. ZAWSZE loguj aktywność przy istotnych zmianach:
   - Zmiana statusu (completed)
   - Zmiana priorytetu, daty, czasu
   - Dodanie/usunięcie podzadań
   - Przypisanie do kogoś
   
2. Używaj useCollaboration na poziomie komponentu:
   - TaskDetailsModal → full access
   - TaskCard → tylko presence
   - Header → tylko notifications
   
3. Sprawdzaj uprawnienia przed akcjami:
   const canEdit = activeCollaborators.find(c => 
     c.id === currentUser.id && ['owner', 'editor'].includes(c.role)
   )
   
4. Pokazuj feedback użytkownikowi:
   - Toasts po akcjach
   - Loading states
   - Error handling
   
5. Optymalizuj re-renders:
   - useCallback dla handlers
   - Memo dla expensive components
   - Filter po taskId w hook
   
6. Mobile-first:
   - Presence indicators: size="sm" na mobile
   - Notifications: fullscreen drawer na mobile
   - Comments: compact mode
*/
