import React, {ComponentProps, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode} from 'react';
import {TableVirtuoso} from 'react-virtuoso';

type Row = Record<string, unknown>;
type WrappedTableData = {
	data: readonly Row[];
	meta?: {colWidth?: Record<string, number>};
};
type TableData = readonly Row[] | WrappedTableData;

interface Props extends ComponentProps<'div'> {
	title: string;
	data: TableData;
	columns: Array<{
		header:string;
		key?:string;
		width?:string;
		sticky?:boolean;
	}>;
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
	const filtered = useMemo(filterData, [search, sortCol, sortDir]);
	const columns = props.columns.map((column) => ({
		...column,
		dataKey: column.key ?? column.header.toLowerCase().replaceAll(/\s/g, '_'),
	}));

	useEffect(() => {
		const dialog = dialogRef.current;
		if (!dialog) return;
		if (isOpen && !dialog.open) dialog.showModal();
		if (!isOpen && dialog.open) dialog.close();
	}, [isOpen]);
	
	return (<>
		<button type="button" className="button button--primary" onClick={()=>setIsOpen(true)}>Show Table</button>
		<dialog
			ref={dialogRef}
			className="data-table-dialog"
			aria-label={props.title}
			onCancel={(event)=>{event.preventDefault(); setIsOpen(false);}}
			onClose={()=>setIsOpen(false)}
		>
			<div className="layout">
				<header className="header">
					<h2 className="title">{props.title}</h2>
					<div className="actions">
						<label className="data-table-search">
							<input type="search" aria-label='Search table' placeholder="Search..." value={search} onChange={event=>handleSearch(event.target.value)} />
						</label>
						<button type="button" className="button" onClick={()=>setIsOpen(false)} aria-label="Close table">Close</button>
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
								{columns.map(({header, dataKey, width, sticky})=>(
									<th
										key={dataKey}
										style={getColumnStyle(width, meta?.colWidth?.[dataKey], header.length)}
										className={sticky ? 'sticky-col' : undefined}
										aria-sort={sortCol === dataKey ? (sortDir === 'asc' ? 'ascending' : 'descending') : 'none'}
									>
										<button type="button" className="data-table-sort" onClick={()=>handleSortCol(dataKey)}>
											{header}{sortCol === dataKey ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
										</button>
									</th>
								))}
							</tr>
						)}
						itemContent={(_, row)=> (
							<>
								{columns.map(({dataKey, width, sticky, header})=>(
									<td
										key={dataKey}
										style={getColumnStyle(width, meta?.colWidth?.[dataKey], header.length)}
										className={sticky ? 'sticky-col' : undefined}
										title={String(row[dataKey] ?? '')}
									>
										{String(row[dataKey] ?? '')}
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
	return {width: width ?? `${Math.max(contentLength ?? 0, headerLength)}ch`};
}

function hasWrappedData(data:TableData): data is WrappedTableData {
	return !Array.isArray(data);
}
