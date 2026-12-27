import { set } from 'lodash';
import React, {ComponentProps, useMemo, useState, type ReactNode} from 'react';
import { Table, Drawer, type TableProps, ColumnProps, RowDataType, Button, InputGroup, Input, SortType } from 'rsuite';
import 'rsuite/Drawer/styles/index.css';
import 'rsuite/Table/styles/index.css';

import SearchIcon from '@rsuite/icons/Search';
import CloseIcon from '@rsuite/icons/Close';

interface Props extends ComponentProps<'div'> {
	title: string;
	data: TableProps['data'];
	columns: Array<{
		header:string;
		key?:string;
		width?:number;
		flex?:number;
	}>;
};

export default function DataTable(props: Props): ReactNode {
	const [isOpen, setIsOpen] = useState(false);
	
	let meta:{ colWidth:Record<string, number> };
	let data = props.data!;
	if (!Array.isArray(data) && typeof (data as any)['meta'] === 'object') {
		meta = (data as any).meta;
		data = (data as any).data;
	}
	
	const [search, setSearch] = useState('');
	// const [filtered, setFiltered] = useState<readonly any[]|null>(data);
	const [sortCol, setSortCol] = useState<string>();
	const [sortDir, setSortDir] = useState<SortType>();
	
	const filtered = useMemo(filterData, [search, sortCol, sortDir]);
	
	return (<>
		<Button onClick={()=>setIsOpen(true)}>Show Table</Button>
		<Drawer 
			placement='bottom' 
			open={isOpen} 
			size='full'
			onClose={()=>setIsOpen(false)}
			
		>
			<Drawer.Header>
				<Drawer.Title>{props.title}</Drawer.Title>
				<Drawer.Actions>
					<InputGroup inside style={{width: 300}}>
						<Input placeholder='Search...' value={search} onChange={handleSearch} />
						{search?(
							<InputGroup.Button onClick={()=>handleSearch('')}>
								<SearchIcon />
							</InputGroup.Button>
						):(
							<InputGroup.Addon><CloseIcon /></InputGroup.Addon>
						)}
					</InputGroup>
				</Drawer.Actions>
			</Drawer.Header>
			<Drawer.Body>
				<Table
					virtualized
					fillHeight={true}
					cellBordered={true}
					data={filtered}
					sortColumn={sortCol}
					sortType={sortDir}
					onSortColumn={handleSortCol}
					affixHorizontalScrollbar={true}
				>
					{props.columns.map(({header, key, width, flex})=>{
						const dataKey = key ?? header.toLowerCase().replaceAll(/\s/g, '_');
						const props:ColumnProps<RowDataType> = {
							sortable: true,
							resizable: true,
						};
						
						if (width) {
							props.width = width;
						} else {
							props.flexGrow = flex ?? meta?.colWidth[dataKey] ?? 1;
						}
						return (
						<Table.Column 
							{...props}
						>
							<Table.HeaderCell>{header}</Table.HeaderCell>
							<Table.Cell dataKey={dataKey} />
						</Table.Column>);
					})}
				</Table>
			</Drawer.Body>
		</Drawer>
	</>);
	
	function handleSortCol(col:string, type?:SortType) {
		setSortCol(col);
		setSortDir(type);
		// handleSearch(search);
	}
	
	function handleSearch(val:string) {
		setSearch(val);
	}
	
	function filterData() {
		let out:any[];
		if (search) {
			out = data.filter(item=>{
				return Object.keys(item).some(key =>
					String(item[key]).toLowerCase().includes(search.toLowerCase())
				)
			});
		} else {
			out = data.slice();
		}
		if (sortCol && sortDir) {
			out.sort((a:any, b:any)=>{
				let ac = a[sortCol];
				let bc = b[sortCol];
				switch(typeof ac) {
					case 'string':
						if (sortDir === 'asc') {
							return ac.localeCompare(bc);
						} else {
							return bc.localeCompare(ac);
						}
					case 'number':
						if (sortDir === 'asc') {
							return ac - bc;
						} else {
							return bc - ac;
						}
				}
				return 0;
			});
		}
		console.log(`SORTED: ${sortCol}, ${sortDir}`, out);
		return out;
	}
}
