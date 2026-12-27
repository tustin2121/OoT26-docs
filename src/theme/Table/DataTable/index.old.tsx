import React, {ComponentProps, use, useState, type ReactNode} from 'react';
import { 
	Table, Drawer, 
	RowDataType, Button, IconButton, Divider, Popover, Whisper,
	HStack, Box, Text, InputGroup, Input, DateRangePicker, InputPicker,
} from 'rsuite';
import type {
	TableProps, ColumnProps, HeaderCellProps, RowKeyType, DateRange, 
} from 'rsuite';
import CloseOutlineIcon from '@rsuite/icons/CloseOutline';

import { faFilter, faSortAmountDown, faSortAmountUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import 'rsuite/Drawer/styles/index.css';
import 'rsuite/Table/styles/index.css';
import { OverlayTriggerHandle } from 'rsuite/esm/internals/Overlay';

interface Props extends ComponentProps<'div'> {
	title: string;
	data: TableProps['data'];
	columns: Array<{
		header:string;
		key?:string;
		width?:number;
		flex?:number;
		sticky?:boolean;
	}>;
};

type SortDirection = 'asc'|'desc'|null;
type FilterType = 'text'|'number'|'date'|'bool';

interface CustomHeaderCellProps extends HeaderCellProps<RowDataType, RowKeyType> {
	onFilter: (colKey:string, value?:any)=>void;
	onSort: (sortCol:string, sortType?:SortDirection)=>void;
	filterType: FilterType;
};

// https://rsuitejs.com/components/table-filterable/
// Custom header cell with filter and sort
function CustomHeaderCell({ children, onFilter, filterType, dataKey, onSort, ...rest }:CustomHeaderCellProps){
	const ref = React.useRef<OverlayTriggerHandle>(null);
	const [isFiltered, setIsFiltered] = React.useState(false);
	const [sortDirection, setSortDirection] = React.useState<SortDirection>(null);
	// Store the current filter value to restore it when reopening the popover
	const [currentFilterValue, setCurrentFilterValue] = React.useState<any>(null);

	const handleApplyFilter = (value:any) => {
		setIsFiltered(!!value);
		setCurrentFilterValue(value); // Store the current filter value
		onFilter(dataKey!, value);
		ref.current?.close();
	};

	const handleClearFilter = () => {
		setIsFiltered(false);
		setCurrentFilterValue(null); // Clear the stored filter value
		onFilter(dataKey!, null);
		handleSort(null);
		ref.current?.close();
	};

	// Prevent event bubbling to the header cell
	const stopPropagation:React.MouseEventHandler<HTMLDivElement> = (event) => {
		event.stopPropagation();
	};

	// Handle custom sorting
	const handleSort = (direction:SortDirection) => {
		setSortDirection(direction);
		// Get the App component's handleSortColumn function from context or props
		onSort?.(dataKey!, direction);
		ref.current?.close();
	};

	// Common filter action buttons
	const FilterActions = ({ onApply, value }:{ onApply:()=>void, value?:any}) => (
		<HStack mt={10} justify="flex-end" spacing={10}>
			<Button appearance="subtle" onClick={handleClearFilter} size="xs">
				Clear
			</Button>
			<Button appearance="primary" onClick={onApply} size="xs">
				Apply
			</Button>
		</HStack>
	);

	let FilterComponent:(prop:{ onFilter:(val:any)=>void, close?:boolean })=>React.JSX.Element;

	switch (filterType) {
		case 'text':
			FilterComponent = ({ onFilter, close }) => {
				// Initialize with the current filter value if available
				const [value, setValue] = React.useState<string>(currentFilterValue || '');
				return (
					<Box w={250}>
						<Text muted mb={10}>
							Filter by {children}
						</Text>
						<InputGroup inside size="sm">
							<Input placeholder={`Type to filter...`} value={value} onChange={setValue} />
							{value && (
								<InputGroup.Button onClick={() => setValue('')}>
									<CloseOutlineIcon />
								</InputGroup.Button>
							)}
						</InputGroup>
						<FilterActions onApply={() => handleApplyFilter(value)} />
					</Box>
				);
			};
			break;

		case 'number':
			FilterComponent = ({ onFilter, close }) => {
				// Initialize with the current filter values if available
				const [min, setMin] = React.useState<number|string>(currentFilterValue?.min || '');
				const [max, setMax] = React.useState<number|string>(currentFilterValue?.max || '');

				const handleApply = () => {
					const hasFilter = min !== '' || max !== '';
					handleApplyFilter(hasFilter ? { min, max } : null);
				};

				return (
					<Box w={250}>
						<Text muted mb={10}>
							Filter by {children}
						</Text>
						<HStack spacing={10}>
							<Input placeholder="Min" size="sm" type="number" value={min} onChange={setMin} />
							<span>to</span>
							<Input placeholder="Max" size="sm" type="number" value={max} onChange={setMax} />
						</HStack>
						<FilterActions onApply={handleApply} />
					</Box>
				);
			};
			break;

		case 'date':
			FilterComponent = ({ onFilter, close }) => {
				// Initialize with the current filter value if available
				const [value, setValue] = React.useState<DateRange|null>(currentFilterValue || null);
				// Create a reference to the Popover content element
				const containerRef = React.useRef<HTMLDivElement>(null);

				return (
					<Box w={250} ref={containerRef}>
						<Text muted mb={10}>
							Filter by {children}
						</Text>
						<DateRangePicker
							showOneCalendar
							size="sm"
							value={value}
							onChange={setValue}
							container={() => containerRef.current!}
						/>
						<FilterActions onApply={() => handleApplyFilter(value)} />
					</Box>
				);
			};
			break;

		case 'bool':
			FilterComponent = ({ onFilter, close }) => {
				// Initialize with the current filter value if available
				const [value, setValue] = React.useState(currentFilterValue);
				// Create a reference to the Popover content element
				const containerRef = React.useRef<HTMLDivElement>(null);

				const options = [
					{ label: 'Active', value: true },
					{ label: 'Inactive', value: false }
				];

				return (
					<Box w={250} ref={containerRef}>
						<Text muted mb={10}>
							Filter by {children}
						</Text>
						<InputPicker
							data={options as any}
							size="sm"
							value={value}
							onChange={setValue}
							w="100%"
							cleanable
							container={() => containerRef.current!}
						/>
						<FilterActions onApply={() => handleApplyFilter(value)} />
					</Box>
				);
			};
			break;
	}

	return (
		<Table.HeaderCell dataKey={dataKey} {...rest}>
			<HStack justify="space-between" align="center">
				<span>{children}</span>
				<Whisper
					ref={ref}
					placement="bottomEnd"
					trigger="click"
					speaker={
						<Popover zIndex={2000} onClick={stopPropagation}>
							<Box p={10}>
								{/* Sort Controls */}
								<Box>
									<Text muted mb={10}>
										Sort {children}
									</Text>
									<HStack spacing={10}>
										<Button
											appearance={sortDirection === 'asc' ? 'primary' : 'default'}
											onClick={() => handleSort('asc')}
											startIcon={<FontAwesomeIcon icon={faSortAmountUp} />}
											size="xs"
											block
										>
											Ascending
										</Button>
										<Button
											appearance={sortDirection === 'desc' ? 'primary' : 'default'}
											onClick={() => handleSort('desc')}
											startIcon={<FontAwesomeIcon icon={faSortAmountDown} />}
											size="xs"
											block
										>
											Descending
										</Button>
									</HStack>
								</Box>

								{/* Filter Controls */}
								{FilterComponent && (
									<>
										<Divider />
										<FilterComponent onFilter={handleApplyFilter} />
									</>
								)}
							</Box>
						</Popover>
					}
				>
					<IconButton
						appearance={isFiltered || sortDirection ? 'primary' : 'subtle'}
						size="xs"
						color="blue"
						icon={
							sortDirection ? (
								sortDirection === 'asc' ? (
									<FontAwesomeIcon icon={faSortAmountUp} />
								) : (
									<FontAwesomeIcon icon={faSortAmountDown} />
								)
							) : (
								<FontAwesomeIcon icon={faFilter} />
							)
						}
						onClick={stopPropagation}
					/>
				</Whisper>
			</HStack>
		</Table.HeaderCell>
	);
};

export default function DataTable(props: Props): ReactNode {
	const [isOpen, setIsOpen] = useState(false);
	const [sortCol, setSortCol] = useState<string>();
	const [sortType, setSortType] = useState<SortDirection>();
	const [filters, setFilters] = useState<Record<string, any>>();
	const [filteredData, setFilteredData] = useState<any[]>();
	
	let meta:{ colWidth:Record<string, number> };
	let data = props.data!;
	if (!Array.isArray(data) && typeof (data as any)['meta'] === 'object') {
		meta = (data as any).meta;
		data = (data as any).data;
	}
	
	return (<>
		<Button onClick={()=>setIsOpen(true)}>Show Table</Button>
		<Drawer 
			placement='bottom' 
			open={isOpen} 
			size='full'
			onClose={()=>setIsOpen(false)}
			// zIndex={20}
		>
			<Drawer.Header>
				<Drawer.Title>{props.title}</Drawer.Title>
			</Drawer.Header>
			<Drawer.Body>
				<Table
					virtualized
					fillHeight={true}
					cellBordered={true}
					data={data}
				>
					{props.columns.map(({header, key, width, flex, sticky})=>{
						const dataKey = key ?? header.toLowerCase().replaceAll(/\s/g, '_');
						const props:ColumnProps<RowDataType> = {
							// sortable: true,
							fullText: true,
						};
						
						if (width) {
							props.width = width;
							props.resizable = true;
						} else {
							props.minWidth = 50;
							props.flexGrow = flex ?? meta?.colWidth[dataKey] ?? 1;
						}
						if (sticky) props.fixed = true;
						return (
						<Table.Column 
							{...props}
						>
							<CustomHeaderCell
								filterType='text'
								onFilter={handleFilter}
								onSort={handleSort}
							>{header}</CustomHeaderCell>
							<Table.Cell dataKey={dataKey} />
						</Table.Column>);
					})}
				</Table>
			</Drawer.Body>
		</Drawer>
	</>);
	
	function handleFilter(colKey:string, value?:any) {
		const newFilters = { ...filters };
		if (value === null) {
			delete newFilters[colKey];
		} else {
			newFilters[colKey] = value;
		}
		setFilters(newFilters);
    	applyFilters(newFilters, sortCol!, sortType!);
	}
	function handleSort(col:string, type?:SortDirection) {
		setSortCol(sortCol);
		setSortType(type);
		applyFilters(filters!, sortCol!, sortType!);
	}
	function applyFilters(activeFilters:Record<string, any>, sortCol:string, sortDir:SortDirection) {
		let filteredRes = [...data];
		Object.keys(activeFilters).forEach(key=>{
			const filterVal = activeFilters[key];
			const type:FilterType = 'text' as FilterType; //TODO
			switch (type) {
				case 'text':
					filteredRes = filteredRes.filter(item=>
						String(item[key]).toLowerCase().includes(filterVal.toLowerCase())
					);
					break;
				case 'number':
					// Number range filter
					if (filterVal.min !== '' && filterVal.max !== '') {
						filteredRes = filteredRes.filter(
							item => item[key] >= Number(filterVal.min) && item[key] <= Number(filterVal.max)
						);
					} else if (filterVal.min !== '') {
						filteredRes = filteredRes.filter(item => item[key] >= Number(filterVal.min));
					} else if (filterVal.max !== '') {
						filteredRes = filteredRes.filter(item => item[key] <= Number(filterVal.max));
					}
					break;
				case 'date':
					// Date range filter
					if (filterVal && filterVal[0] && filterVal[1]) {
						const startDate = new Date(filterVal[0]);
						const endDate = new Date(filterVal[1]);

						filteredRes = filteredRes.filter(item => {
							const itemDate = new Date(item[key]);
							return itemDate >= startDate && itemDate <= endDate;
						});
					}
					break;
				case 'bool':
					// Boolean filter - ensure we're comparing boolean values
					if (filterVal !== null) {
						// Only filter if a value is selected
						filteredRes = filteredRes.filter(item => item[key] === filterVal);
					}
					break;
			}
		});
		// Apply sorting if available
		if (sortCol && sortDir) {
			filteredRes.sort((a, b) => {
				const x = a[sortCol];
				const y = b[sortCol];

				if (typeof x === 'string') {
					if (sortDir === 'asc') {
						return x.localeCompare(y);
					} else {
						return y.localeCompare(x);
					}
				} else {
					if (sortDir === 'asc') {
						return x - y;
					} else {
						return y - x;
					}
				}
			});
		}

		setFilteredData(filteredRes);
	}
}
