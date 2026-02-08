import React from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Globe } from 'lucide-react';

const LanguageSwitcher = () => {
    const { i18n } = useTranslation();
    const currentLanguage = i18n.language;

    const toggleLanguage = () => {
        const newLang = currentLanguage === 'en' ? 'ta' : 'en';
        i18n.changeLanguage(newLang);
    };

    return (
        <Button
            onClick={toggleLanguage}
            variant="outline"
            className="flex items-center gap-2 border-[#15558d] text-[#15558d] hover:bg-[#15558d] hover:text-white transition-all"
            title={currentLanguage === 'en' ? 'Switch to Tamil' : 'Switch to English'}
        >
            <Globe className="w-4 h-4" />
            <span className="font-bold text-sm">
                {currentLanguage === 'en' ? 'த' : 'EN'}
            </span>
        </Button>
    );
};

export default LanguageSwitcher;
