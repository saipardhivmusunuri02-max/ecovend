
import { NotificationSettings } from "./types";

export const requestNotificationPermission = async (): Promise<boolean> => {
  if (!("Notification" in window)) {
    console.error("This browser does not support desktop notifications");
    return false;
  }

  if (Notification.permission === "granted") return true;
  
  const permission = await Notification.requestPermission();
  return permission === "granted";
};

export const sendPushNotification = (title: string, body: string, icon: string = 'https://cdn-icons-png.flaticon.com/512/1814/1814420.png') => {
  if (Notification.permission === "granted") {
    new Notification(`EcoVend: ${title}`, {
      body,
      icon,
    });
  }
};

export const triggerEventNotification = (
  type: keyof NotificationSettings, 
  settings: NotificationSettings | undefined, 
  title: string, 
  body: string
) => {
  if (!settings || settings[type]) {
    sendPushNotification(title, body);
  }
};

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  lowBalance: true,
  rewards: true,
  transactions: true,
  impactMilestones: true,
};
