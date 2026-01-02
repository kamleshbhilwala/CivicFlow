import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Search, Check } from 'lucide-react';

interface PremiumDropdownProps {
    label: string;
    value: string;
    onChange: (value: string) => void;
    options: string[];
    placeholder?: string;
    searchable?: boolean;
}

const PremiumDropdown: React.FC<PremiumDropdownProps> = ({
    label,
    value,
    onChange,
    options,
    placeholder = "Select...",
    searchable = false
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeIndex, setActiveIndex] = useState(-1);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const listRef = useRef<HTMLDivElement>(null);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setActiveIndex(-1);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Filter options based on search
    const filteredOptions = options.filter(option =>
        option.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSelect = (option: string) => {
        onChange(option);
        setIsOpen(false);
        setSearchTerm('');
        setActiveIndex(-1);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (!isOpen) {
            if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                setIsOpen(true);
                e.preventDefault();
            }
            return;
        }

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setActiveIndex(prev => (prev < filteredOptions.length - 1 ? prev + 1 : prev));
                break;
            case 'ArrowUp':
                e.preventDefault();
                setActiveIndex(prev => (prev > 0 ? prev - 1 : prev));
                break;
            case 'Enter':
                e.preventDefault();
                if (activeIndex >= 0 && activeIndex < filteredOptions.length) {
                    handleSelect(filteredOptions[activeIndex]);
                }
                break;
            case 'Escape':
                setIsOpen(false);
                setActiveIndex(-1);
                break;
        }
    };

    // Scroll active item into view
    useEffect(() => {
        if (isOpen && activeIndex >= 0 && listRef.current) {
            const activeItem = listRef.current.children[activeIndex] as HTMLElement;
            if (activeItem) {
                activeItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            }
        }
    }, [activeIndex, isOpen]);

    return (
        <div className="relative group" ref={dropdownRef} onKeyDown={handleKeyDown} tabIndex={0}>
            <label className="block text-sm font-semibold mb-1 text-gray-800 dark:text-gray-300">
                {label}
            </label>

            {/* Trigger Button */}
            <div
                onClick={() => {
                    setIsOpen(!isOpen);
                    if (!isOpen && searchable) {
                        setTimeout(() => inputRef.current?.focus(), 0);
                    }
                }}
                className={`
          w-full p-3 rounded-xl border cursor-pointer transition-all duration-300 flex items-center justify-between outline-none
          ${isOpen
                        ? 'border-yellow-500 ring-2 ring-yellow-500/20 bg-white dark:bg-gray-900 shadow-lg'
                        : 'border-gray-300 dark:border-gray-600 bg-white/80 dark:bg-gray-900/50 hover:bg-white dark:hover:bg-gray-900 hover:border-yellow-500/50'}
        `}
            >
                <div className="flex items-center gap-2 overflow-hidden">

                    {/* If searchable and no value is selected, we could show input here maybe? 
              For now keeping it simple: trigger opens dropdown, search is inside dropdown 
              OR search acts as trigger. 
              Let's do standard trigger for State, and Search Trigger for District?
              Actually the design asked for "Search box dropdown". 
              Let's put search input INSIDE the dropdown top for "State" style, 
              and for Autocomplete style, the trigger IS the input.
          */}
                    <span className={`truncate font-medium ${value ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>
                        {value || placeholder}
                    </span>
                </div>
                <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-yellow-500' : ''}`} />
            </div>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute z-50 left-0 right-0 mt-2 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border border-gray-100 dark:border-gray-700 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up origin-top transform transition-all">

                    {/* Search Bar (Only if searchable) */}
                    {searchable && (
                        <div className="p-3 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => {
                                        setSearchTerm(e.target.value);
                                        setActiveIndex(0);
                                    }}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Search..."
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-yellow-500/50 text-gray-900 dark:text-white"
                                    onClick={(e) => e.stopPropagation()}
                                />
                            </div>
                        </div>
                    )}

                    {/* Options List */}
                    <div className="max-h-60 overflow-y-auto p-1 custom-scrollbar" ref={listRef}>
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option, index) => (
                                <div
                                    key={option}
                                    onClick={() => handleSelect(option)}
                                    className={`
                    flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all duration-200
                    ${value === option || index === activeIndex
                                            ? 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 font-bold'
                                            : 'text-gray-700 dark:text-gray-300 hover:bg-sky-50 dark:hover:bg-sky-900/20 hover:scale-[1.02]'}
                  `}
                                    onMouseEnter={() => setActiveIndex(index)}
                                >
                                    <span>{option}</span>
                                    {value === option && <Check className="w-4 h-4 text-yellow-500" />}
                                </div>
                            ))
                        ) : (
                            <div className="p-4 text-center text-gray-400 text-sm">
                                No results found
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PremiumDropdown;
