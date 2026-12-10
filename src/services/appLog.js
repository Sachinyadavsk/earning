
import { Platform } from 'react-native';
const API_URL = 'https://reapbucks.com/api/v1/app-log.php';

export const appLog = async ({
    token = null,
    userId = null,
    activityType,
    screenName = '',
    actionName = '',
    description = '',
    extra = {},
}) => {
    try {
        const payload = {
            user_id: userId,
            activity_type: activityType,
            screen_name: screenName,
            action_name: actionName,
            description: description,

            device_info: JSON.stringify({
                platform: Platform.OS,
                version: String(Platform.Version),
                ...extra,
            }),
        };

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
                "Content-Type": "application/json",
                "Cache-Control": "no-cache",
            },
            body: JSON.stringify(payload),
        });

        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const result = await response.json();
        if (!result.status) {
            console.log('Activity log failed:', result.message);
        }
        return result;

    } catch (error) {
        console.log('Activity API error:', error.message);
        return null;
    }
};
