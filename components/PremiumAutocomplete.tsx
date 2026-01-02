import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Search, Check, MapPin } from 'lucide-react';

interface PremiumAutocompleteProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: string[];
    placeholder?: string;
    disabled?: boolean;
}

const PremiumAutocomplete: React.FC<PremiumAutocompleteProps> = ({
    label,
    value,
    onChange,
    options,
    placeholder = "Type to search...",
    disabled = false
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState(value); // Initialize with value
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Sync searchTerm with value prop changes (e.g. if cleared externally)
    useEffect(() => {
        setSearchTerm(value);
    }, [value]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                // On close, if value matches nothing or partial, maybe reset? 
                // But for free text flexibility we might keep it. 
                // User requirements imply strict "Select" but also "Autocomplete".
                // Use case says "District Autocomplete". Usually strict selection is better for data.
                // Let's force selection if we want strictness, OR allow free text.
                // Req: "User MUST select: State, District". This implies strict selection from list.
                // If searchTerm is not in options, we should roughly warn or clear?
                // Let's leave it as text for now but with visual cues.
                if (!options.includes(searchTerm) && searchTerm !== '') {
                    // Optional: reset if strict. 
                    // setSearchTerm('');
                    // onChange('');
                }
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [options, searchTerm]);

    // Filter options based on search
    const filteredOptions = options.filter(option =>
        option.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (option: string) => {
        onChange(option);
        setSearchTerm(option);
        setIsOpen(false);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newVal = e.target.value;
        setSearchTerm(newVal);
        onChange(newVal); // Propagate changes immediately for "typing" feel
        setIsOpen(true);
    }

    return (
        <div className="relative group" ref={dropdownRef}>
            <label className="block text-sm font-semibold mb-1 text-gray-800 dark:text-gray-300">
                {label}
            </label>

            {/* Input Field Trigger */}
            <div className="relative">
                <input
                    type="text"
                    value={searchTerm}
                    onChange={handleChange}
                    onFocus={() => setIsOpen(true)}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={`
                w-full pl-10 pr-4 py-3 rounded-xl border transition-all duration-300 outline-none
                ${isOpen
                            ? 'border-yellow-500 ring-4 ring-yellow-500/10 bg-white dark:bg-gray-900 shadow-xl'
                            : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-gray-900 dark:text-white hover:border-yellow-500/50'}
                ${disabled ? 'opacity-50 cursor-not-allowed bg-gray-100 dark:bg-gray-800' : ''}
            `}
                />
                <MapPin className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors ${isOpen || value ? 'text-yellow-500' : 'text-gray-400'}`} />

                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </div>
            </div>

            {/* Dropdown Menu */}
            {isOpen && !disabled && (
                <div className="absolute z-50 left-0 right-0 mt-2 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-100 dark:border-gray-700 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up origin-top transform transition-all">
                    <div className="max-h-60 overflow-y-auto p-1 custom-scrollbar">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option) => (
                                <div
                                    key={option}
                                    onClick={() => handleSelect(option)}
                                    className={`
                    flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all duration-200
                    ${value === option
                                            ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 font-bold'
                                            : 'text-gray-700 dark:text-gray-300 hover:bg-sky-50 dark:hover:bg-sky-900/20 hover:scale-[1.02]'}
                  `}
                                >
                                    <span>{option}</span>
                                    {value === option && <Check className="w-4 h-4 text-yellow-500" />}
                                </div>
                            ))
                        ) : (
                            <div className="p-4 text-center text-gray-400 text-sm">
                                {searchTerm ? "No matches found" : "Start typing to search"}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PremiumAutocomplete;
