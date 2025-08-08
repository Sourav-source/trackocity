import React, { useState, useRef, useEffect } from 'react';
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";

const CustomDropdown = ({
    list = [],
    placeholder = 'Select an option',
    onSelect,
    labelKey = 'name',
    valueKey = 'field',
    selectedValue,
    setSelectedValue,
    bg = '#1b1c1e',
    disabled = false,
    className = '',
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const isObjectList = list.length > 0 && typeof list[0] === 'object';

    const handleSelect = (item) => {
        const value = isObjectList ? item[valueKey] : item;

        if (setSelectedValue) setSelectedValue(value);
        if (onSelect) onSelect(item);

        setIsOpen(false);
    };

    const getLabel = (item) => (isObjectList ? item[labelKey] : item);
    const getValue = (item) => (isObjectList ? item[valueKey] : item);

    const selectedLabel = list.find((item) => getValue(item) === selectedValue);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div ref={dropdownRef} className={`custom-dropdown-container ${className}`} style={{ position: 'relative', width: '200px', }}>
            <div
                className={`custom-dropdown-container-dropdown-header`}
                onClick={() => !disabled && setIsOpen((prev) => !prev)}
                style={{
                    padding: '10px',
                    borderRadius: '5px',
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: "14px",
                    overflow: 'hidden'
                }}
            >
                {selectedLabel ? getLabel(selectedLabel) : placeholder}
                <span style={{ marginLeft: '10px' }}>{isOpen ? <IoIosArrowDown /> : <IoIosArrowUp />}</span>
            </div>
            {isOpen && !disabled && (
                <ul
                    className="dropdown-list"
                    style={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        background: bg,
                        maxHeight: '250px',
                        overflowY: 'auto',
                        zIndex: 10,
                        marginTop: '5px',
                        listStyle: 'none',
                        padding: "0 15px",
                        fontSize: '14px'
                    }}
                >
                    {list.map((item, index) => (
                        <li
                            key={index}
                            onClick={() => handleSelect(item)}
                            style={{
                                padding: '10px',
                                cursor: 'pointer',
                                borderBottom: '1px solid #eee',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.background = '#47484E80')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = bg)}
                        >
                            {getLabel(item)}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default CustomDropdown;
