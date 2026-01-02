import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';

interface PremiumDatePickerProps {
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; // Mimic native event for easier integration
    min?: string;
    max?: string;
}

const PremiumDatePicker: React.FC<PremiumDatePickerProps> = ({
    label,
    value,
    onChange,
    min,
    max
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const [currentDate, setCurrentDate] = useState(new Date()); // For navigation
    const [selectedDate, setSelectedDate] = useState<Date | null>(value ? new Date(value) : null);

    useEffect(() => {
        if (value) {
            const d = new Date(value);
            if (!isNaN(d.getTime())) {
                setSelectedDate(d);
                setCurrentDate(d);
            }
        }
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

    const handleDateClick = (day: number) => {
        const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
        // Adjust timezone offset to ensure correct string format
        const offset = newDate.getTimezoneOffset();
        const d = new Date(newDate.getTime() - (offset * 60 * 1000));

        // Format YYYY-MM-DD
        const dateString = d.toISOString().split('T')[0];

        // Create synthetic event to match expected props interface
        const syntheticEvent = {
            target: { value: dateString }
        } as React.ChangeEvent<HTMLInputElement>;

        onChange(syntheticEvent);
        setSelectedDate(newDate);
        setIsOpen(false);
    };

    const changeMonth = (delta: number) => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + delta, 1));
    };

    const changeYear = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const newYear = parseInt(event.target.value);
        setCurrentDate(new Date(newYear, currentDate.getMonth(), 1));
    }

    const changeMonthSelect = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const newMonth = parseInt(event.target.value);
        setCurrentDate(new Date(currentDate.getFullYear(), newMonth, 1));
    }

    const renderCalendar = () => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        const totalDays = daysInMonth(year, month);
        const startDay = firstDayOfMonth(year, month);

        const days = [];
        // Empty slots for start of month
        for (let i = 0; i < startDay; i++) {
            days.push(<div key={`empty-${i}`} className="h-9 w-9"></div>);
        }

        // Days
        for (let i = 1; i <= totalDays; i++) {
            const isSelected = selectedDate &&
                selectedDate.getDate() === i &&
                selectedDate.getMonth() === month &&
                selectedDate.getFullYear() === year;

            const isToday = new Date().getDate() === i &&
                new Date().getMonth() === month &&
                new Date().getFullYear() === year;

            days.push(
                <button
                    key={i}
                    onClick={() => handleDateClick(i)}
                    className={`
            h-9 w-9 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 relative group
            ${isSelected
                            ? 'bg-sky-400 text-white shadow-lg shadow-sky-400/30 ring-2 ring-yellow-400 ring-offset-1 dark:ring-offset-gray-900 border border-yellow-300'
                            : 'text-gray-700 dark:text-gray-300 hover:bg-sky-50 dark:hover:bg-sky-900/30 hover:text-sky-600 hover:-translate-y-1 hover:shadow-md'}
            ${isToday && !isSelected ? 'bg-gray-100 dark:bg-gray-800 font-bold border border-gray-200 dark:border-gray-700' : ''}
          `}
                >
                    {i}
                    {/* Subtle Glow on Hover */}
                    {!isSelected && <div className="absolute inset-0 rounded-full bg-sky-200/20 blur-md opacity-0 group-hover:opacity-100 transition-opacity"></div>}
                </button>
            );
        }
        return days;
    };

    const years = Array.from({ length: 100 }, (_, i) => new Date().getFullYear() - i + 5); // 5 years future, 95 past
    const months = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    return (
        <div className="relative group w-full" ref={containerRef}>
            <label className="block text-sm font-semibold mb-1 text-gray-800 dark:text-gray-300">
                {label}
            </label>

            {/* Trigger Input */}
            <div
                onClick={() => setIsOpen(!isOpen)}
                className={`
            w-full p-3 pl-12 rounded-xl border cursor-pointer transition-all duration-300 flex items-center bg-white dark:bg-gray-900
            ${isOpen
                        ? 'border-sky-400 ring-4 ring-sky-400/10 shadow-xl'
                        : 'border-gray-300 dark:border-gray-600 hover:border-sky-400 hover:shadow-lg hover:shadow-sky-400/10'}
        `}
            >
                <CalendarIcon className={`absolute left-4 w-5 h-5 transition-colors duration-300 ${isOpen ? 'text-sky-500' : 'text-gray-400 group-hover:text-sky-500'}`} />
                <span className={`font-medium ${value ? 'text-gray-900 dark:text-white' : 'text-gray-400'}`}>
                    {value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : "Select Date"}
                </span>
            </div>

            {/* Calendar Popup */}
            {isOpen && (
                <div className="absolute z-50 left-0 mt-3 p-4 bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-700 rounded-2xl shadow-2xl animate-fade-in-up w-[320px] backdrop-blur-3xl">
                    {/* Header */}
                    <div className="flex justify-between items-center mb-4">
                        <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                            <ChevronLeft className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        </button>

                        <div className="flex gap-2">
                            <select
                                value={currentDate.getMonth()}
                                onChange={changeMonthSelect}
                                className="p-1 text-sm font-bold bg-transparent text-gray-800 dark:text-white outline-none cursor-pointer hover:text-sky-600 transition-colors"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {months.map((m, i) => <option key={m} value={i}>{m}</option>)}
                            </select>
                            <select
                                value={currentDate.getFullYear()}
                                onChange={changeYear}
                                className="p-1 text-sm font-bold bg-transparent text-gray-800 dark:text-white outline-none cursor-pointer hover:text-sky-600 transition-colors"
                                onClick={(e) => e.stopPropagation()}
                            >
                                {years.map(y => <option key={y} value={y}>{y}</option>)}
                            </select>
                        </div>

                        <button onClick={() => changeMonth(1)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full transition-colors">
                            <ChevronRight className="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        </button>
                    </div>

                    {/* Weekdays */}
                    <div className="grid grid-cols-7 mb-2 text-center">
                        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                            <span key={d} className="text-xs font-bold text-gray-400 uppercase tracking-wide">{d}</span>
                        ))}
                    </div>

                    {/* Days Grid */}
                    <div className="grid grid-cols-7 gap-1 place-items-center">
                        {renderCalendar()}
                    </div>
                </div>
            )}
        </div>
    );
};

export default PremiumDatePicker;
