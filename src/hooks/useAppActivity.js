
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { appLog } from '../services/appLog';

const useAppActivity = (userId = null, token = null) => {

    useEffect(() => {
        const logActivity = (actionName, description) => {
            appLog({
                userId,
                token,
                activityType: 'app',
                actionName,
                description,
            });
        };

        logActivity('app_open', 'App opened');

        const subscription = AppState.addEventListener(
            'change',
            (nextState) => {

                if (nextState === 'active') {
                    logActivity(
                        'app_foreground',
                        'App moved to foreground'
                    );
                }

                if (nextState === 'background') {
                    logActivity(
                        'app_background',
                        'App moved to background'
                    );
                }

                if (nextState === 'inactive') {
                    logActivity(
                        'app_inactive',
                        'App became inactive'
                    );
                }
            }
        );

        return () => subscription.remove();

    }, [userId, token]);
};

export default useAppActivity;
