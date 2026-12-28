import React, {ComponentProps, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode} from 'react';
import {TableVirtuoso} from 'react-virtuoso';

export type Row = Record<string, unknown>;
export type WrappedTableData = {
	data: readonly Row[];
	meta?: {colWidth?: Record<string, number>};
};
export type TableData = readonly Row[] | WrappedTableData;
type ResizeGesture = {
	columnKey: string;
	startX: number;
	startWidth: number;
	startWidthCss: string;
	pointerId: number;
};

interface Props extends ComponentProps<'div'> {
	title: string;
	data: TableData;
	columns: Array<{
		header:string;
		marshall?:(row:Row)=>any,
		type?:keyof typeof MARSHALLS;
		key?:string;
		width?:string;
		sticky?:boolean;
	}>;
};

const MARSHALLS = {
	'string': (row:Row, dataKey:string)=>String(row[dataKey]),
	'int': (row:Row, dataKey:string)=>String(row[dataKey]),
	'bool': (row:Row, dataKey:string)=>{
		if (row[dataKey]) return <><span className='glitch-yes'>&#x2713;</span></>;
		return <></>;
	},
};

export default function DataTable(props: Props): ReactNode {
	const dialogRef = useRef<HTMLDialogElement>(null);
	const [isOpen, setIsOpen] = useState(false);
	
	const wrappedData = hasWrappedData(props.data) ? props.data : undefined;
	const meta = wrappedData?.meta;
	const data: readonly Row[] = wrappedData?.data ?? props.data as readonly Row[];
	
	const [search, setSearch] = useState('');
	const [sortCol, setSortCol] = useState<string>();
	const [sortDir, setSortDir] = useState<'asc'|'desc'>('asc');
	const [columnOrder, setColumnOrder] = useState<string[]>([]);
	const [columnWidths, setColumnWidths] = useState<Record<string, string>>({});
	const resizeGesture = useRef<ResizeGesture | null>(null);
	const draggedColumn = useRef<string | null>(null);
	const filtered = useMemo(filterData, [search, sortCol, sortDir]);
	const baseColumns = props.columns.map((column) => ({
		...column,
		dataKey: column.key ?? column.header.toLowerCase().replaceAll(/\s/g, '_'),
		getData: column.marshall ?? MARSHALLS[column.type ?? 'string'],
	}));
	const columns = columnOrder.length
		? [...baseColumns].sort((a, b) => columnOrder.indexOf(a.dataKey) - columnOrder.indexOf(b.dataKey))
		: baseColumns;

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;
		if (isOpen && !dialog.open) dialog.showModal();
		if (!isOpen && dialog.open) dialog.close();
	}, [isOpen]);
	
	return (<>
		<button type="button" className="button button--primary" onClick={()=>setIsOpen(true)}>
			Click to show {props.title} table<br/>
			({data.length} rows)
		</button>
		<dialog
			ref={dialogRef}
			className="data-table-dialog"
			aria-label={props.title}
			onCancel={(event)=>{event.preventDefault(); setIsOpen(false);}}
			onClose={()=>setIsOpen(false)}
		>
			<div className="layout">
				<header className="header">
					<h1 className="title">{props.title}</h1>
					<span>Click headers to sort, drag to reorder columns</span>
					<div className="actions">
						<label className="data-table-search">
							<input type="search" aria-label='Filter table' placeholder="Filter..." value={search} onChange={event=>handleSearch(event.target.value)} />
						</label>
						<button type="button" className="button button--primary" onClick={()=>setIsOpen(false)} aria-label="Close table">Close</button>
					</div>
				</header>
				<div className="body">
					<TableVirtuoso
						className="data-table-virtuoso"
						data={filtered}
						minOverscanItemCount={{top: 8, bottom: 12}}
						// computeItemKey={(index, row)=>String(row.id ?? row[columns[0]?.dataKey] ?? index)}
						fixedHeaderContent={()=> (
							<tr>
								{columns.map(({header, dataKey, width, sticky}, columnIndex)=>(
									<th
										key={dataKey}
										style={getColumnStyle(columnWidths[dataKey] ?? width, meta?.colWidth?.[dataKey], header.length)}
										className={sticky ? 'sticky-col' : undefined}
										aria-sort={sortCol === dataKey ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
										draggable
										tabIndex={0}
										aria-label={`${header}. Drag to reorder; press Alt+Left or Alt+Right to move.`}
										onDragStart={event=>handleColumnDragStart(event, dataKey)}
										onDragOver={event=>event.preventDefault()}
										onDrop={event=>handleColumnDrop(event, dataKey)}
										onDragEnd={()=>{draggedColumn.current = null;}}
										onKeyDown={event=>{
											if (event.altKey && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
												event.preventDefault();
												moveColumn(dataKey, columnIndex + (event.key === 'ArrowLeft' ? -1 : 1));
											}
										}}
									>
										<button type="button" className="data-table-sort" onClick={()=>handleSortCol(dataKey)}>
											<span>{header}</span> <span style={{paddingInlineStart:10}}>{sortCol === dataKey ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}</span>
										</button>
										<span
											className="data-table-resize-handle"
											role="separator"
											aria-orientation="vertical"
											aria-label={`Resize ${header} column`}
											tabIndex={0}
											onPointerDown={event=>startResize(event, dataKey, columnWidths[dataKey] ?? getColumnStyle(width, meta?.colWidth?.[dataKey], header.length).width as string)}
											onPointerMove={handleResizeMove}
											onPointerUp={finishResize}
											onPointerCancel={finishResize}
											onKeyDown={event=>{
												if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
													event.preventDefault();
													const delta = event.key === 'ArrowLeft' ? -0.5 : 0.5;
													setColumnWidths(previous=>({
														...previous,
														[dataKey]: addCssDelta(previous[dataKey] ?? getColumnStyle(width, meta?.colWidth?.[dataKey], header.length).width as string, delta, 'rem'),
													}));
												}
											}}
										/>
									</th>
								))}
							</tr>
						)}
						itemContent={(_, row)=> (
							<>
								{columns.map(({dataKey, getData, width, sticky, header})=>(
									<td
										key={dataKey}
										style={getColumnStyle(columnWidths[dataKey] ?? width, meta?.colWidth?.[dataKey], header.length)}
										className={sticky ? 'sticky-col' : undefined}
										title={String(row[dataKey] ?? '')}
									>
										{getData(row, dataKey)}
										{/* {String(row[dataKey] ?? '')} */}
									</td>
								))}
							</>
						)}
					/>
				</div>
			</div>
		</dialog>
	</>);
	
	function handleSortCol(col:string) {
		if (sortCol === col) setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
		else {
			setSortCol(col);
			setSortDir('asc');
		}
	}
	
	function handleSearch(val:string) {
		setSearch(val);
	}

	function handleColumnDragStart(event:React.DragEvent<HTMLTableCellElement>, columnKey:string) {
		draggedColumn.current = columnKey;
		event.dataTransfer.effectAllowed = 'move';
		event.dataTransfer.setData('text/plain', columnKey);
	}

	function handleColumnDrop(event:React.DragEvent<HTMLTableCellElement>, targetKey:string) {
		event.preventDefault();
		const sourceKey = draggedColumn.current ?? event.dataTransfer.getData('text/plain');
		if (sourceKey && sourceKey !== targetKey) {
			const sourceIndex = columns.findIndex(column=>column.dataKey === sourceKey);
			const targetCell = event.currentTarget.getBoundingClientRect();
			let targetIndex = columns.findIndex(column=>column.dataKey === targetKey);
			if (event.clientX > targetCell.left + targetCell.width / 2) targetIndex++;
			if (sourceIndex < targetIndex) targetIndex--;
			moveColumn(sourceKey, targetIndex);
		}
		draggedColumn.current = null;
	}

	function moveColumn(columnKey:string, targetIndex:number) {
		const currentOrder = columns.map(column=>column.dataKey);
		const sourceIndex = currentOrder.indexOf(columnKey);
		if (sourceIndex < 0 || targetIndex < 0 || targetIndex >= currentOrder.length) return;
		currentOrder.splice(sourceIndex, 1);
		currentOrder.splice(targetIndex, 0, columnKey);
		setColumnOrder(currentOrder);
	}

	function startResize(event:React.PointerEvent<HTMLSpanElement>, columnKey:string, startWidthCss:string) {
		if (event.button !== 0) return;
		event.preventDefault();
		event.stopPropagation();
		const cell = event.currentTarget.parentElement;
		if (!cell) return;
		resizeGesture.current = {
			columnKey,
			startX: event.clientX,
			startWidth: cell.getBoundingClientRect().width,
			startWidthCss,
			pointerId: event.pointerId,
		};
		event.currentTarget.setPointerCapture(event.pointerId);
	}

	function handleResizeMove(event:React.PointerEvent<HTMLSpanElement>) {
		const gesture = resizeGesture.current;
		if (!gesture || event.pointerId !== gesture.pointerId) return;
		const delta = Math.max(48 - gesture.startWidth, event.clientX - gesture.startX);
		setColumnWidths(previous=>({
			...previous,
			[gesture.columnKey]: addCssDelta(gesture.startWidthCss, delta, 'px'),
		}));
	}

	function finishResize(event:React.PointerEvent<HTMLSpanElement>) {
		if (resizeGesture.current?.pointerId === event.pointerId) resizeGesture.current = null;
	}
	
	function filterData() {
		let out:Row[];
		if (search) {
			out = data.filter(item => {
				return Object.keys(item).some(key =>
					String(item[key] ?? '').toLowerCase().includes(search.toLowerCase())
				)
			});
		} else {
			out = data.slice();
		}
		if (sortCol) {
			out.sort((a, b) => {
				const left = a[sortCol];
				const right = b[sortCol];
				const comparison = typeof left === 'number' && typeof right === 'number'
					? left - right
					: String(left ?? '').localeCompare(String(right ?? ''), undefined, {numeric: true});
				return sortDir === 'asc' ? comparison : -comparison;
			});
		}
		return out;
	}
}

function getColumnStyle(width:string|undefined, contentLength:number|undefined, headerLength:number): CSSProperties {
	return {
		width: width ?? `${Math.max(contentLength ?? 0, headerLength)}ch`,
		maxWidth: width ?? `${Math.max(contentLength ?? 0, headerLength)}ch`,
	};
}

function addCssDelta(width:string, delta:number, unit:string): string {
	const operator = delta < 0 ? '-' : '+';
	return `calc(${width} ${operator} ${Math.abs(delta)}${unit})`;
	// return `${Math.abs(delta)}${unit}`;
}

function hasWrappedData(data:TableData): data is WrappedTableData {
	return !Array.isArray(data);
}
