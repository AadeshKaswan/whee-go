import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck } from 'lucide-react';
import { wheegoApi } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { formatISTDateTime } from '@/lib/ist';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Badge } from '@/components/ui/Badge';
import { NotificationWorkflowDiagram } from '@/components/infographics/Infographics';

export function NotificationsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: notifications = [] } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => wheegoApi.listNotifications(),
    enabled: Boolean(user),
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markRead = async (id: string) => {
    await wheegoApi.markNotificationRead(id);
    await queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  const markAllRead = async () => {
    await wheegoApi.markAllNotificationsRead();
    await queryClient.invalidateQueries({ queryKey: ['notifications'] });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-3xl font-bold text-[#F7F4F5]">Notifications</h1>
          <p className="mt-0.5 text-sm text-[#9E9EA9]">
            Activity alerts in IST ({unreadCount} unread)
          </p>
        </div>

        {unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllRead} className="gap-1.5">
            <CheckCheck className="h-4 w-4" />
            Mark All as Read
          </Button>
        )}
      </div>

      <NotificationWorkflowDiagram />

      {notifications.length === 0 ? (
        <EmptyState
          icon={<Bell className="h-4 w-4" />}
          title="No notifications yet"
          description="You will be notified here when members express interest, accept requests, message you, or review your ID."
        />
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <Card key={n.id} className={n.isRead ? '' : 'border-[#F43F70]/35 bg-[#1C1C22]'}>
              <CardContent className="flex flex-wrap items-start justify-between gap-3 p-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h2 className="font-heading text-sm font-bold text-[#F7F4F5]">{n.title}</h2>
                    {!n.isRead && <Badge tone="brand">Unread</Badge>}
                  </div>
                  <p className="text-sm text-[#C8C8D2]">{n.message}</p>
                  <p className="text-xs text-[#9E9EA9]">{formatISTDateTime(n.createdAt)}</p>
                </div>

                {!n.isRead && (
                  <Button variant="ghost" size="sm" onClick={() => markRead(n.id)}>
                    Mark read
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
