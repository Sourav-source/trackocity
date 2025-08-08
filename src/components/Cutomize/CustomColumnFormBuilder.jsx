import { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCustomizeColumnsWithViews, updateCustomColumnValues } from "../../redux/reducers/customizeColumnsSlice";
import { removeDoubleUnderScore } from "../../utils";
import { Tooltip } from "react-tooltip";
import "react-tooltip/dist/react-tooltip.css";
import CustomDropdown from "../CustomDropdown";
import { IoIosInformationCircleOutline } from "react-icons/io";
import { UpdateCustomColumns } from "../../services/api/tableDataApis";
import { toastSetter } from "../ToastContainer";

const CustomColumnFormBuilder = ({ open, onClose, onAddColumn, editCustomColumn }) => {
    const [newColumnName, setNewColumnName] = useState('');
    const [formulaTokens, setFormulaTokens] = useState([]); // Store formula as array of tokens

    const [selectedColumn, setSelectedColumn] = useState('');
    const editColName = useRef(null)
    const [numValue, setNumValue] = useState('');
    const [operator, setOperator] = useState('+');
    const [editingTokenIndex, setEditingTokenIndex] = useState(null);
    const [editingTokenType, setEditingTokenType] = useState(null); // 'operator', 'column', or 'number'
    const [editingNumValue, setEditingNumValue] = useState('');
    const [operatorBtnClick, setOperatorBtnClick] = useState(false);
    // const [errors, setErrors] = useState('devide by zero is not allowed')
    const dropdownRef = useRef(null);
    const dispatch = useDispatch()

    const columns = useSelector((state) => state.customizeColumns);
    let { clickedView, currentView } = useSelector(
        (state) => state.customizeColumns
    );
    // const columnConfigs = columns?.columnConfigs?.filter((col) => !col?.isCustomColumn) || [];
    const columnConfigs = columns?.allReportingTableCols?.filter((col) => !col?.isCustomColumn)?.sort((a, b) => a?.name?.localeCompare(b.name)) || [];

    // Computed formula string from tokens
    const formula = formulaTokens.join(' ');


    // Handle clicks outside the dropdown
    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setEditingTokenIndex(null);
                setEditingTokenType(null);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    useEffect(() => {
        if (editCustomColumn) {
            setNewColumnName(editCustomColumn.name);
            editColName.current = editCustomColumn.name
            setFormulaTokens(editCustomColumn.customFormula.split(' '));
        }
        () => {
            editColName.current = null
        }
    }, [editCustomColumn])



    // Reset form
    const resetForm = (resetNameAlso) => {
        resetNameAlso && setNewColumnName('');
        setFormulaTokens([]);
        setSelectedColumn('');
        setNumValue('');
        setOperator('+');
        setEditingTokenIndex(null);
        setEditingTokenType(null);
    };

    // Handle close
    const handleClose = () => {
        resetForm(true);
        onClose();
    };

    // Add selected column to formula
    const addColumnToFormula = () => {
        if (!selectedColumn) return;

        // if column includes space then replace it with double underscore __
        let colValue = selectedColumn?.includes(" ") ? selectedColumn.replace(/ /g, "__") : selectedColumn

        // Add operator first if formula isn't empty
        if (formulaTokens.length > 0) {

            setFormulaTokens(prev => {
                // console.log('prev[prev.length - 1] ,', prev[prev.length - 1] === "(")
                if (prev[prev.length - 1] === "(") {
                    return [...prev, colValue];
                }
                if (isOperator(prev[prev.length - 1])) {
                    return [...prev, colValue];
                }
                return [...prev, operator, colValue]
            });
        } else {
            setFormulaTokens([colValue]);
        }
        setSelectedColumn('');

        // Add an operator immediately after
        // if (formulaTokens.length === 0) {
        //     // Only add immediate operator if this was the first item
        //     setEditingTokenIndex(1); // Position where operator would be
        //     setEditingTokenType('operator');
        // }
    };

    // Add numeric value to formula
    const addNumValueToFormula = () => {
        if (!numValue) return;

        // Add operator first if formula isn't empty
        if (formulaTokens.length > 0) {

            setFormulaTokens(prev => {
                if (isOperator(prev[prev.length - 1])) {
                    return [...prev, numValue];
                }
                if (prev[prev.length - 1] === "(") {
                    return [...prev, numValue];
                }
                return [...prev, operator, numValue]
            });
        } else {
            setFormulaTokens([numValue]);
        }
        setNumValue('');

        // // Add an operator immediately after
        // if (formulaTokens.length === 0) {
        //     // Only add immediate operator if this was the first item
        //     setEditingTokenIndex(1); // Position where operator would be
        //     setEditingTokenType('operator');
        // }
    };




    //  formula validation
    const validateFormula = () => {
        // Comprehensive bracket and syntax validation
        const cleanedFormula = formula.replace(/\s+/g, '');

        // Check for formulas starting with invalid operators
        const invalidStartOperators = ['+', '*', '/', ')'];
        if (invalidStartOperators.includes(cleanedFormula[0])) {
            return `Formula cannot start with " ${formula?.[0]} "`;
        }


        // Check for division by zero
        if (formula.includes('/ 0')) {
            return 'Division by zero is not allowed';
        }

        // Check for unique column name
        if (columnConfigs.some((col) => col.name?.toLocaleLowerCase() === newColumnName?.toLocaleLowerCase() || col.field?.toLocaleLowerCase() === newColumnName?.toLocaleLowerCase())) {
            if (editCustomColumn) {
                if (newColumnName?.toLocaleLowerCase() !== editColName.current.toLowerCase()) {
                    return "Column Name must be unique. Similer Column Name Already Exists.";
                }
            } else {
                return "Column Name must be unique. This Column Name Already Exists.";
            }
        }

        // Check for unique column name
        if (newColumnName?.length > 12) {
            return `Column name has ${newColumnName?.length} characters. Column Name must be less than 15 characters.`;
        }

        // detect if column name includes space or special characters
        const match = newColumnName.replace(/\s/g, ' ').match(/[^a-zA-Z0-9 %]/);
        if (match) {
            return `Column name must not include "${match[0]}" `;
        }




        // Detect nonsensical bracket and operator arrangements
        const complexBracketChecks = () => {
            // Check for invalid bracket sequences
            const invalidBracketPatterns = [
                /\)\(/,    // Closing bracket immediately followed by opening bracket
                /\(\)/,    // Closing bracket immediately followed by opening bracket
                /\)[a-zA-Z]/,  // Closing bracket followed directly by a column name
                /[a-zA-Z]\(/,  // Column name immediately followed by opening bracket
                /\(\s*[-+*/]\s*\)/, // Operator enclosed within parentheses without operands
                /\(\s*[-+*/]\s*[a-zA-Z0-9]/, // Operator followed by a number or string immediately after an opening parenthesis
                // /\(\s*[a-zA-Z0-9]\s*[-+*/]/,  // Number or string followed by an operator before a closing parenthesis
                /[-+*/]\s*\)/  // Operator followed by a closing parenthesis without an operand

            ];

            for (const pattern of invalidBracketPatterns) {
                if (pattern.test(cleanedFormula)) {
                    // console.log('pattern', pattern, "\n", "cleanedFormula", cleanedFormula)
                    return 'Invalid formula syntax. Check your bracket and operator placement.';
                }
            }

            return null;
        };

        // Run complex bracket checks
        const bracketCheckResult = complexBracketChecks();
        if (bracketCheckResult) {
            return bracketCheckResult;
        }

        // Check for unbalanced brackets
        const openBrackets = (cleanedFormula.match(/\(/g) || []).length;
        const closeBrackets = (cleanedFormula.match(/\)/g) || []).length;

        if (openBrackets !== closeBrackets) {
            return 'Brackets are not balanced. Make sure all opening brackets have a corresponding closing bracket.';
        }

        // Validate bracket nesting and sequence
        const validateBracketSequence = () => {
            let bracketStack = [];
            let lastToken = null;

            for (let i = 0; i < cleanedFormula.length; i++) {
                const char = cleanedFormula[i];

                if (char === '(') {
                    // Opening bracket must follow an operator or be at the start
                    if (lastToken && !/[+\-*/\(]/.test(lastToken)) {
                        return 'Invalid opening bracket placement';
                    }
                    bracketStack.push(char);
                } else if (char === ')') {
                    // Closing bracket must have a matching opening bracket
                    if (bracketStack.length === 0) {
                        return 'Unexpected closing bracket';
                    }
                    bracketStack.pop();
                }

                lastToken = char;
            }

            // Ensure all brackets are closed
            if (bracketStack.length > 0) {
                return 'Unclosed brackets found';
            }

            return null;
        };

        const bracketSequenceResult = validateBracketSequence();
        if (bracketSequenceResult) {
            return bracketSequenceResult;
        }


        // Check for formulas ending with invalid operators
        const invalidEndOperators = ['+', '-', '*', '/', '('];
        if (invalidEndOperators.includes(cleanedFormula[cleanedFormula.length - 1])) {
            return `Formula cannot end with ${formula.at(formula.length - 1)} `
        }

        // Check for consecutive operators
        if (/[+\-*/]{2,}/.test(cleanedFormula)) {
            return 'Multiple consecutive operators are not allowed.';
        }


        // Check formula length
        if (cleanedFormula.length > 200) {
            return 'Formula is too long. Maximum 200 characters allowed.';
        }


        const anomalyPatterns = [
            /\b\/\s*0\b/,     // Division by zero
            /\b0\s*\/\b/,     // Zero as denominator
            /\*\s*0\b/,       // Multiplication by zero
            /\*\*/,           // Potential power operator misuse
            /\/\//            // Double division
        ];

        const matchedPattern = anomalyPatterns.find(pattern => pattern.test(formula.replace(/\s+/g, ' ').trim()));
        if (matchedPattern) {
            // console.log('Matched pattern:', matchedPattern);
            return 'Formula contains potentially problematic mathematical operations';
        }


        // If all validations pass
        return true;
    };

    //

    // Remove token from formula
    const removeTokenFromFormula = (index) => {

        // Logic to properly remove tokens maintaining formula integrity
        const newTokens = [...formulaTokens];

        // If removing a middle operator, remove adjacent operator too
        if (isOperator(newTokens[index])) {
            // Just remove the operator
            if (!newTokens[index + 1]) {
                newTokens.splice(index, 1);
            }
        } else {
            // Removing a value (column or number)
            if (index > 0 && index < newTokens.length - 1) {
                // If in the middle, remove the operator before or after it
                // Let's remove the operator after
                if (newTokens[index] === ')') {
                    newTokens.splice(index, 1);
                } else {
                    newTokens.splice(index, 2);
                }
            } else if (index > 0) {
                // Last item with operator before it
                if (newTokens[index] === ')') {
                    newTokens.splice(index, 1);
                } else {
                    newTokens.splice(index - 1, 2);
                }
            } else if (newTokens.length > 1) {
                // First item with operator after it
                newTokens.splice(index, 2);
            } else {
                // Single item
                newTokens.splice(index, 1);
            }
        }

        setFormulaTokens(newTokens);
        setEditingTokenIndex(null);
        setEditingTokenType(null);
    };

    // Change operator in-place
    const lastOperator = formulaTokens[formulaTokens.length - 1]
    const changeOperator = (index, newOperator) => {

        if (
            newOperator === '(' && formulaTokens.length > 0 &&
            (lastOperator !== '*' &&
                lastOperator !== '/' &&
                lastOperator !== '+' &&
                lastOperator !== '-'
            )
        ) {
            if (lastOperator === "(") {
                const newTokens = [...formulaTokens];
                newTokens[index] = newOperator;
                setFormulaTokens(newTokens);
            } else {
                const newTokens = [...formulaTokens];
                newTokens[index] = "*";
                newTokens[index + 1] = newOperator;
                setFormulaTokens(newTokens);
            }

        }
        else {
            const newTokens = [...formulaTokens];
            newTokens[index] = newOperator;
            setFormulaTokens(newTokens);
        }
        setEditingTokenIndex(null);
        setEditingTokenType(null);
        setOperatorBtnClick(false);
    };

    // Change column in-place
    const changeColumn = (index, newColumn) => {
        const newTokens = [...formulaTokens];
        newTokens[index] = newColumn;
        setFormulaTokens(newTokens);
        setEditingTokenIndex(null);
        setEditingTokenType(null);
        setOperatorBtnClick(false);
    };

    // Change number in-place
    const changeNumber = (index) => {
        if (!editingNumValue) return;

        const newTokens = [...formulaTokens];
        newTokens[index] = editingNumValue;
        setFormulaTokens(newTokens);
        setEditingTokenIndex(null);
        setEditingTokenType(null);
        setEditingNumValue('');
    };

    // Start editing number
    const startEditingNumber = (index, value) => {
        setEditingNumValue(value);
        setEditingTokenIndex(index);
        setEditingTokenType('number');
    };

    // Helper to check if a token is an operator
    const isOperator = (token) => {
        return ['+', '-', '*', '/'].includes(token);
    };

    // Helper to check if a token is a number
    const isNumber = (token) => {
        return !isNaN(parseFloat(token)) && isFinite(token);
    };

    // Helper to display operator symbol
    const displayOperator = (op) => {
        switch (op) {
            case '*': return '×';
            case '/': return '÷';
            default: return op;
        }
    };

    // Handle submit
    const handleSubmit = () => {

        if (editCustomColumn) {
            const updatedValues = { ...editCustomColumn, field: newColumnName, name: newColumnName, customFormula: formula, }
            // dispatch(updateCustomColumnValues(updatedValues))

            const view_name = clickedView || currentView
            UpdateCustomColumns(updatedValues).then(() => {
                dispatch(updateCustomColumnValues(updatedValues))
                dispatch(fetchCustomizeColumnsWithViews(view_name))
            })
                .catch((errorMessage) => {
                    toastSetter("error", errorMessage);
                })
                .finally(() => {
                    resetForm();
                    onClose();
                });
            return
        }
        onAddColumn(newColumnName, formula);
        resetForm();
    };

    const isLastValueOperator = () => {
        return isOperator(formula[formula.length - 1])
    }

    const operatorIndex = () => {
        return isLastValueOperator() ? formulaTokens.length - 1 : formulaTokens.length
    }



    const submitBtnTooltipText = () => {
        // !newColumnName || formulaTokens.length === 0 
        return typeof validateFormula() !== 'boolean' ? 'Fix The Validation Error Before Submitting' : !newColumnName ? "Add Name To Formula Before Submitting" : formulaTokens.length === 0 ? "Create Formula" : 'Submit'
    }


    if (!open) return null;

    return (
        <div className="custom-modal-overlay">
            <div className="glass-wrapper">
                <div className="custom-modal-container" >
                    <h2 className="modal-title" style={{}}>
                        Create Custom Column
                    </h2>

                    <div className="custom-columns-tools">
                        <div className="form-group">
                            <label className="form-label">Column Name</label>
                            <input
                                type="text"
                                className="form-input"
                                value={newColumnName}
                                onChange={(e) => setNewColumnName(e.target.value?.trimStart())}
                                placeholder="Enter column name"
                                style={{ background: "transparent" }}
                            />
                        </div>

                        <div className="form-group">
                            <h3 className=" form-label">Build Formula</h3>
                            <div className="form-row">
                                <div className="form-column">
                                    <label className="form-label">Column</label>
                                    {/* <select
                                        className="form-input width-200"
                                        value={selectedColumn}
                                        onChange={(e) => setSelectedColumn(e.target.value)}
                                    >
                                        <option value="">Select a column</option>
                                        {columnConfigs.map((col) => (
                                            <option key={col.isCustomColumn ? col.id : col.field} value={col.field}>
                                                {col.name}
                                            </option>
                                        ))}
                                    </select> */}
                                    <CustomDropdown
                                        list={columnConfigs}
                                        labelKey="name"
                                        valueKey="field"
                                        placeholder="Select a column"
                                        selectedValue={selectedColumn}
                                        setSelectedValue={setSelectedColumn}
                                        bg="#1b1c1e" // Light gray background
                                    />

                                    <button
                                        className="btn"
                                        disabled={!selectedColumn}
                                        onClick={addColumnToFormula}
                                        style={{ marginTop: '8px' }}
                                    >
                                        Add Column
                                    </button>
                                </div>



                                <div className="form-column" style={{ flex: 0.5 }}>
                                    <label className="form-label">Number</label>
                                    <input
                                        value={numValue}
                                        onChange={(e) => setNumValue(e.target.value)}
                                        placeholder="Add Number Values Here .."
                                        className="form-input width-200"
                                        type="number"
                                    />
                                    <button
                                        disabled={!numValue}
                                        className="btn"
                                        onClick={addNumValueToFormula}
                                        style={{ marginTop: '8px' }}
                                    >
                                        Add Number
                                    </button>
                                </div>


                                <div className="form-column" style={{ display: "flex", marginTop: '-19px', gap: "10px", alignItems: 'center' }}>

                                    <button disabled={false} className="custom-col-bracket-button " onClick={() => changeOperator(formulaTokens.length, '(')}>(</button>
                                    <button disabled={false} className="custom-col-bracket-button " onClick={() => changeOperator(formulaTokens.length, ')')}>)</button>
                                    <button disabled={false} className="custom-col-operator-btns" onClick={() => changeOperator(operatorIndex(), '+')}>+</button>
                                    <button disabled={false} className="custom-col-operator-btns " onClick={() => changeOperator(operatorIndex(), '-')}>-</button>
                                    <button disabled={false} className="custom-col-operator-btns " onClick={() => changeOperator(operatorIndex(), '*')}>x</button>
                                    <button disabled={false} className="custom-col-operator-btns" onClick={() => changeOperator(operatorIndex(), '/')}>/</button>
                                </div>

                            </div>




                            <div className="form-group" style={{ marginTop: '16px' }}>
                                <label className="form-label">Edit Formula</label>
                                <div className="formula-display" style={{ padding: '10px', border: '1px solid #ccc', borderRadius: '4px', minHeight: '40px' }}>
                                    {formulaTokens.length === 0 ? (
                                        <span style={{ color: '#888' }}>Your formula will appear here</span>
                                    ) : (
                                        <div style={{ display: 'flex', }}>
                                            <div className="formula-tokens" style={{ display: 'flex', flex: '1', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                                                {formulaTokens.map((token, index) => (
                                                    <div
                                                        key={index}
                                                        style={{
                                                            padding: '4px 8px',
                                                            borderRadius: '4px',
                                                            backgroundColor: isOperator(token) ? 'transparent' : isNumber(token) ? '#FF7B001A' : '#D5D90033',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            border: isOperator(token) ? '1px dashed #D5D90033' : '1px solid #FF7B001A',
                                                            position: 'relative',
                                                            fontFamily: "Lato"
                                                        }}
                                                    >
                                                        {/* For operators */}
                                                        {isOperator(token) ? (
                                                            <div
                                                                style={{ cursor: 'pointer' }}
                                                                onClick={() => {
                                                                    setEditingTokenIndex(index);
                                                                    setEditingTokenType('operator');
                                                                }}
                                                            >
                                                                {displayOperator(token)}
                                                            </div>
                                                        ) : isNumber(token) ? (
                                                            /* For numbers */
                                                            <div
                                                                style={{ cursor: 'pointer' }}
                                                                onClick={() => startEditingNumber(index, token)}
                                                            >
                                                                {token}
                                                            </div>
                                                        ) : (
                                                            /* For columns */
                                                            <div
                                                                style={{ cursor: 'pointer' }}
                                                                onClick={() => {
                                                                    setEditingTokenIndex(index);
                                                                    setEditingTokenType('column');
                                                                }}
                                                            >
                                                                {removeDoubleUnderScore(token)}
                                                            </div>
                                                        )}

                                                        {/* Operator dropdown */}
                                                        {editingTokenType === 'operator' && editingTokenIndex === index && (
                                                            <div
                                                                ref={dropdownRef}
                                                                style={{
                                                                    position: 'absolute',
                                                                    top: '100%',
                                                                    left: 0,
                                                                    zIndex: 10,
                                                                    backgroundColor: 'rgb(27, 28, 30)',
                                                                    // border: "1.45px solid #FFFFFF80",
                                                                    borderRadius: '4px',
                                                                    boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                                                                    width: '140px',
                                                                    color: '#fff',
                                                                    padding: "0px 10px"
                                                                }}
                                                            >
                                                                <div
                                                                    style={{ padding: '6px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                                                                    onClick={() => changeOperator(index, '+')}
                                                                >
                                                                    + (Add)
                                                                </div>
                                                                <div
                                                                    style={{ padding: '6px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                                                                    onClick={() => changeOperator(index, '-')}
                                                                >
                                                                    - (Subtract)
                                                                </div>
                                                                <div
                                                                    style={{ padding: '6px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                                                                    onClick={() => changeOperator(index, '*')}
                                                                >
                                                                    × (Multiply)
                                                                </div>
                                                                <div
                                                                    style={{ padding: '6px 12px', cursor: 'pointer' }}
                                                                    onClick={() => changeOperator(index, '/')}
                                                                >
                                                                    ÷ (Divide)
                                                                </div>
                                                            </div>
                                                        )}

                                                        {/* Column dropdown */}
                                                        {editingTokenType === 'column' && editingTokenIndex === index && (
                                                            <div
                                                                ref={dropdownRef}
                                                                style={{
                                                                    position: 'absolute',
                                                                    top: '100%',
                                                                    left: 0,
                                                                    zIndex: 10,
                                                                    backgroundColor: '#1b1c1e',
                                                                    borderRadius: '4px',
                                                                    boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                                                                    width: '200px',
                                                                    maxHeight: '200px',
                                                                    overflowY: 'auto',
                                                                    padding: '15px 15px'
                                                                }}
                                                            >
                                                                {columnConfigs.map((col) => (
                                                                    <div
                                                                        key={col.isCustomColumn ? col.id : col.field}
                                                                        style={{
                                                                            padding: '6px 12px',
                                                                            cursor: 'pointer',
                                                                            borderBottom: '1px solid #eee',
                                                                            // backgroundColor: col.field === token ? '#f0f8ff' : 'white'
                                                                        }}
                                                                        onClick={() => changeColumn(index, col.field)}
                                                                    >
                                                                        {col.name}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}

                                                        {/* Number editor */}
                                                        {editingTokenType === 'number' && editingTokenIndex === index && (
                                                            <div
                                                                ref={dropdownRef}
                                                                style={{
                                                                    position: 'absolute',
                                                                    top: '100%',
                                                                    left: 0,
                                                                    zIndex: 10,
                                                                    backgroundColor: '#1b1c1e',
                                                                    // border: '1px solid #ccc',
                                                                    borderRadius: '4px',
                                                                    boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                                                                    padding: '8px',
                                                                    width: '150px'
                                                                }}
                                                            >
                                                                <input
                                                                    type="number"
                                                                    value={editingNumValue}
                                                                    onChange={(e) => setEditingNumValue(e.target.value)}
                                                                    style={{
                                                                        width: '100%',
                                                                        padding: '6px',
                                                                        marginBottom: '8px',
                                                                        border: '1px solid #ccc',
                                                                        borderRadius: '4px',
                                                                        background: '#1b1c1e',
                                                                        color: '#fff'
                                                                    }}
                                                                />
                                                                <button
                                                                    onClick={() => changeNumber(index)}
                                                                    style={{
                                                                        padding: '6px 12px',
                                                                        backgroundColor: '#ff7b00',
                                                                        color: 'white',
                                                                        border: 'none',
                                                                        borderRadius: '4px',
                                                                        cursor: 'pointer',
                                                                        width: '100%'
                                                                    }}
                                                                >
                                                                    Update
                                                                </button>
                                                            </div>
                                                        )}

                                                        {/* Operator dropdown for adding a new operator
                                            {editingTokenType === 'operator' && editingTokenIndex === formulaTokens.length && index === formulaTokens.length - 1 && (
                                                <div
                                                    ref={dropdownRef}
                                                    style={{
                                                        position: 'absolute',
                                                        top: '100%',
                                                        right: 0,
                                                        zIndex: 10,
                                                        backgroundColor: 'white',
                                                        border: '1px solid #ccc',
                                                        borderRadius: '4px',
                                                        boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                                                        width: '120px'
                                                    }}
                                                >
                                                    <div
                                                        style={{ padding: '6px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                                                        onClick={() => {
                                                            setFormulaTokens(prev => [...prev, '+']);
                                                            setEditingTokenIndex(null);
                                                            setEditingTokenType(null);
                                                        }}
                                                    >
                                                        + (Add)
                                                    </div>
                                                    <div
                                                        style={{ padding: '6px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                                                        onClick={() => {
                                                            setFormulaTokens(prev => [...prev, '-']);
                                                            setEditingTokenIndex(null);
                                                            setEditingTokenType(null);
                                                        }}
                                                    >
                                                        - (Subtract)
                                                    </div>
                                                    <div
                                                        style={{ padding: '6px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                                                        onClick={() => {
                                                            setFormulaTokens(prev => [...prev, '*']);
                                                            setEditingTokenIndex(null);
                                                            setEditingTokenType(null);
                                                        }}
                                                    >
                                                        × (Multiply)
                                                    </div>
                                                    <div
                                                        style={{ padding: '6px 12px', cursor: 'pointer' }}
                                                        onClick={() => {
                                                            setFormulaTokens(prev => [...prev, '/']);
                                                            setEditingTokenIndex(null);
                                                            setEditingTokenType(null);
                                                        }}
                                                    >
                                                        ÷ (Divide)
                                                    </div>
                                                </div>
                                            )} */}

                                                        <button
                                                            onClick={() => removeTokenFromFormula(index)}
                                                            style={{
                                                                marginLeft: '6px',
                                                                border: 'none',
                                                                background: 'none',
                                                                color: isOperator(token) && formulaTokens[index + 1] ? 'gray' : '#f44336',
                                                                cursor: 'pointer',
                                                                padding: '0 4px',
                                                                fontSize: '16px',
                                                                fontWeight: 'bold',

                                                            }}
                                                        >
                                                            ×
                                                        </button>
                                                    </div>
                                                ))}

                                                {/* Add operator button after the last item */}
                                                {formulaTokens.length > 0 && !isOperator(formulaTokens[formulaTokens.length - 1]) && !["("].some((op) => op === lastOperator) && (
                                                    <div
                                                        style={{
                                                            padding: '4px 8px',
                                                            borderRadius: '4px',
                                                            border: '1px dashed #999',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            position: 'relative'
                                                        }}
                                                        onClick={() => {
                                                            setEditingTokenIndex(formulaTokens.length);
                                                            setOperatorBtnClick((prev) => !prev);
                                                            setEditingTokenType('operator');
                                                        }}
                                                    >
                                                        <span>+ <span style={{ fontSize: '10px', marginLeft: '4px' }}>Click to change</span> </span>
                                                        {(operatorBtnClick) && (
                                                            <div
                                                                ref={dropdownRef}
                                                                style={{
                                                                    position: 'absolute',
                                                                    top: '100%',
                                                                    left: 0,
                                                                    zIndex: 10,
                                                                    backgroundColor: 'rgb(27, 28, 30)',
                                                                    borderRadius: '4px',
                                                                    boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                                                                    width: '140px',
                                                                    padding: "0 10px"
                                                                }}
                                                            >
                                                                <div
                                                                    style={{ padding: '6px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                                                                    onClick={(e) => { e.stopPropagation(); changeOperator(formulaTokens.length, '+') }}
                                                                >
                                                                    + (Add)
                                                                </div>
                                                                <div
                                                                    style={{ padding: '6px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                                                                    onClick={(e) => { e.stopPropagation(); changeOperator(formulaTokens.length, '-') }}
                                                                >
                                                                    - (Subtract)
                                                                </div>
                                                                <div
                                                                    style={{ padding: '6px 12px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        changeOperator(formulaTokens.length, '*')
                                                                    }}
                                                                >
                                                                    × (Multiply)
                                                                </div>
                                                                <div
                                                                    style={{ padding: '6px 12px', cursor: 'pointer' }}
                                                                    onClick={(e) => { e.stopPropagation(); changeOperator(formulaTokens.length, '/') }}
                                                                >
                                                                    ÷ (Divide)
                                                                </div>

                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                            <button onClick={() => resetForm(false)} id="clear-custom-formula" className="btn btn-secondary">Reset</button>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="form-group" style={{ marginTop: '16px' }}>
                                <label className="form-label">Your Current Formula</label>
                                <input
                                    type="text"
                                    className="form-input"
                                    value={removeDoubleUnderScore(formula)}
                                    readOnly
                                    placeholder="Formula will appear here"
                                    style={{ outline: formula.length > 0 && "1px solid #ff7b00" }}
                                />
                            </div>
                            <div>
                                {typeof validateFormula() === "string" && <span style={{ color: 'red', fontWeight: 'bold', display: 'flex', gap: '10px' }}>
                                    <span id="custom-form-validation-info">
                                        <IoIosInformationCircleOutline />
                                    </span>{"Validation Error : " + validateFormula()}</span>}
                            </div>
                        </div>
                        <Tooltip
                            anchorSelect="#custom-formulat-submit-btn"
                            content={submitBtnTooltipText()}
                            place="top-start"
                            className="tooltip"
                            style={{
                                // color: 'red',
                                background: "#424448", // Change background color here
                                // top: "-10px", // Move tooltip up by 10px
                                fontSize: "14px",
                            }}
                        />


                        <div className="form-footer">
                            <button className="btn btn-secondary" onClick={handleClose}>
                                Cancel
                            </button>
                            <button
                                id='custom-formulat-submit-btn'
                                className="btn"
                                onClick={handleSubmit}
                                disabled={!newColumnName || formulaTokens.length === 0 || typeof validateFormula() !== 'boolean'}
                            >
                                {editCustomColumn ? "Update Column" : "Add Column"}
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>

    );
};

export default CustomColumnFormBuilder;