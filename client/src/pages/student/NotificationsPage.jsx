import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteNotification,
  getNotifications,
  markAllAsRead,
  markAsRead,
} from "../../store/slices/notificationSlice";
import {
  MessageCircle,
  BadgeCheck,
  Calendar,
  Settings,
  User,
  ChevronDown,
  Clock5,
  AlertCircle,
  CheckCircle2,
  Clock,
  BellOff
} from "lucide-react";

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const notifications = useSelector((state) => state.notification.list);
  
  const unreadCount = useSelector((state) => state.notification.unreadCount);

  useEffect(() => {
    dispatch(getNotifications());
  }, [dispatch]);

  const markAsReadHandler = (id) => dispatch(markAsRead(id));
  const markAllAsReadHandler = (id) => dispatch(markAllAsRead(id));
  const deleteNotificationHandler = (id) => dispatch(deleteNotification(id));

  const getNotificationIcon = (type) => {
    switch (type) {
      case "feedback":
        return <MessageCircle className="w-6 h-6 text-blue-500" />;

      case "deadline":
        return <Clock5 className="w-6 h-6 text-red-500" />;

      case "approval":
        return <BadgeCheck className="w-6 h-6 text-green-500" />;

      case "meeting":
        return <Calendar className="w-6 h-6 text-purple-500" />;

      case "system":
        return <Settings className="w-6 h-6 text-gray-500" />;

      default:
        //custom combined icon (User + down Arrow)

        return (
          <div className="relative w-6 h-6 text-slate-500 flex items-center justify-center">
            <User className="w-5 h-5 absolute " />
            <ChevronDown className="w-4 h-4 absolute top-4" />
          </div>
        );
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high":
        return "border border-red-500";
        break;

      case "medium":
        return "border border-yellow-500";
        break;

      case "low":
        return "border border-green-500";
        break;

      default:
        return "border border-slate-300";

        break;
    }
  };

  /* 
  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();

    const diffMinutes = Math.floor(diffMs/ (1000 * 60));
    const diffHours = Math.floor(diffMs/ (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs/ (1000 * 60 * 60 *24));
    
    if (diffDays === 1) {
      return "yesterday";
    } else if (diffDays <= 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };
  

  const formatDate = (dateStr) => {
  if (!dateStr) return "N/A";

  const date = new Date(dateStr);
  const now = new Date();

  const diffTime = now - date;
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffTime < 0) {
    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  if (diffDays === 0) {
    return "Today";
  }

  if (diffDays === 1) {
    return "Yesterday";
  }

  if (diffDays < 7) {
    return `${diffDays} days ago`;
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};
*/
const formatDate = (dateStr) => {
  if (!dateStr) return "N/A";

  const date = new Date(dateStr);
  const now = new Date();

  const diffTime = now - date;

  // Future notification
  if (diffTime < 0) {
    return "Just now";
  }

  const diffSeconds = Math.floor(diffTime / 1000);
  const diffMinutes = Math.floor(diffTime / (1000 * 60));
  const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  // Less than 1 minute
  if (diffSeconds < 60) {
    return "Just now";
  }

  // Minutes
  if (diffMinutes < 60) {
    return `${diffMinutes} min ago`;
  }

  // Hours
  if (diffHours < 24) {
    return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  }

  // Days
  if (diffDays < 7) {
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  }

  // Older notifications
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

  const stats = [
    {
      title: "Total",
      value: notifications.length,
      bg: "bg-blue-50",
      iconBg: "bg-blue-100",
      textColor: "text-blue-600",
      titleColor: "text-blue-800",
      valueColor: "text-blue-900",
      Icon: User,
    },

    {
      title: "Unread",
      value: unreadCount,
      bg: "bg-red-50",
      iconBg: "bg-red-100",
      textColor: "text-red-600",
      titleColor: "text-red-800",
      valueColor: "text-red-900",
      Icon: AlertCircle,
    },

    {
      title: "High Priority",
      value: notifications.filter((n) => n.priority === "high").length,
      bg: "bg-yellow-50",
      iconBg: "bg-yellow-100",
      textColor: "text-yellow-600",
      titleColor: "text-yellow-800",
      valueColor: "text-yellow-900",
      Icon: Clock,
    },

    {
      title: "This Week",
      value: notifications.filter((n) => {
        const notifDate = new Date(n.date);
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        return notifDate >= weekAgo;
      }).length,
      bg: "bg-green-50",
      iconBg: "bg-green-100",
      textColor: "text-green-600",
      titleColor: "text-green-800",
      valueColor: "text-green-900",
      Icon: CheckCircle2,
    },
  ];

  return (
    <>
      <div className="space-y-6">
        <div className="card">
          {/*card header */}
          <div className="card-header">
            <div className="flex items-center justify-between ">
              <div>
                <h1 className="card-title">Notifications</h1>
                <p className="card-subtitle">
                  Stay updated with your project progress and deadlines
                </p>
              </div>

              {unreadCount > 0 && (
                <button
                  className="btn-outline btn-small"
                  onClick={markAllAsReadHandler}
                >
                  Mark all as read ({unreadCount})
                </button>
              )}
            </div>
          </div>

          {/* Notification Stats */}

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            {stats.map((item, i) => {
              return (
                <div key={i} className={`${item.bg} rounded-lg p-4`}>
                  <div className="flex items-center">
                    <div className={`p-2 ${item.iconBg} rounded-lg`}>
                      <item.Icon className={`w-5 h-5 ${item.textColor}`} />
                    </div>

                    <div className="ml-3">
                      <p className={`text-sm font-medium ${item.titleColor}`}>
                        {item.title}
                      </p>
                      <p className={`text-sm font-medium ${item.valueColor}`}>
                        {item.value}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Notification list */}
          <div className="space-y-3">
  {notifications.map((notification) => {
    return (
      <div
        key={notification._id}
        className={`relative flex items-start gap-4 px-5 py-4 border-b
          transition-all
          ${
            !notification.isRead
              ? "bg-blue-50/40"
              : "bg-white hover:bg-slate-50"
          }
        `}
      >
        {/* Icon */}
        <div className="flex-shrink-0 mt-1">
          {getNotificationIcon(notification.type)}
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">

          {/* Message */}
          <p
            className={`text-sm leading-6 ${
              !notification.isRead
                ? "text-slate-800 font-medium"
                : "text-slate-700"
            }`}
          >
            {notification.message}
          </p>

          {/* Bottom info */}
          <div className="flex items-center gap-3 mt-2">

            {/* Type */}
            <span
              className={`badge capitalize ${
                notification.type === "feedback"
                  ? "bg-blue-100 text-blue-800"
                  : notification.type === "deadline"
                  ? "bg-red-100 text-red-800"
                  : notification.type === "approval"
                  ? "bg-green-100 text-green-800"
                  : notification.type === "meeting"
                  ? "bg-purple-100 text-purple-800"
                  : "bg-gray-100 text-gray-800"
              }`}
            >
              {notification.type}
            </span>

            {/* Priority only for high */}
            {notification.priority === "high" && (
              <span className="text-xs font-medium text-red-600">
                High Priority
              </span>
            )}

            {/* Unread */}
            {!notification.isRead && (
              <span className="text-xs text-blue-600">
                New
              </span>
            )}
          </div>
        </div>

        {/* Right Side */}
        <div className="flex flex-col items-end gap-3 flex-shrink-0">

          {/* Date */}
          <span className="text-xs text-slate-500 whitespace-nowrap">
            {formatDate(notification.createdAt)}
          </span>

          {/* Actions */}
          <div className="flex items-center gap-3">

            {!notification.isRead && (
              <button
                className="text-xs text-blue-600 hover:text-blue-800"
                onClick={() =>
                  markAsReadHandler(notification._id)
                }
              >
                Mark as read
              </button>
            )}

            <button
              className="text-xs text-red-600 hover:text-red-800"
              onClick={() =>
                deleteNotificationHandler(notification._id)
              }
            >
              Delete
            </button>

          </div>
        </div>
      </div>
    );
  })}
</div>

          {
            notifications.length === 0 && (
              <div className="text-center py-8">
                <div className="flex items-center justify-center mb-3 text-slate-600">
                  
                  <BellOff className="w-12 h-12"/>

                </div>
               
                <p className="text-slate-500">No Notification yet</p>
             </div>
            )
          }


        </div>
      </div>
    </>
  );
};

export default NotificationsPage;
