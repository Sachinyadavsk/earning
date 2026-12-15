import { useEffect, useState } from 'react';
import Colors from '../theme/Color';

const useThemeApp = () => {
    const [themeColor, setThemeColor] = useState(Colors.themeColor);

    useEffect(() => {
        const getThemeApp = async () => {
            try {
                const response = await fetch(
                    'https://reapbucks.com/api/v1/theme_app.php'
                );

                const result = await response.json();

                if (result.status && result.app_theme?.status === '1') {
                    const color = result.app_theme.color_values;

                    if (/^#[0-9A-Fa-f]{6}$/.test(color)) {
                        Colors.themeColor = color;
                        setThemeColor(color);
                    }
                }

                console.log('Updated Colors:', Colors);

            } catch (error) {
                console.log('Theme API Error:', error);
            }
        };

        getThemeApp();
    }, []);

    return themeColor;
};

export default useThemeApp;